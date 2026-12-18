
import express from 'express'
import dotenv from 'dotenv'
import { readFile, writeFile, rename } from 'node:fs/promises'
import { randomUUID, randomBytes, createHash, timingSafeEqual, createHmac } from 'node:crypto'

dotenv.config()

const app = express()
app.use(express.json({ limit: '20kb' }))
const PORT = Number(process.env.API_PORT) || 3001
const TOKEN = process.env.TMDB_ACCESS_TOKEN
const NEXSTREAM_API_KEY = process.env.NEXSTREAM_API_KEY
const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY
const PIN_SESSION_SECRET = process.env.PIN_SESSION_SECRET

const movieGenres = {
  28: 'أكشن', 12: 'مغامرة', 16: 'أنيميشن', 35: 'كوميديا',
  80: 'جريمة', 99: 'وثائقي', 18: 'دراما', 10751: 'عائلي',
  14: 'فانتازيا', 36: 'تاريخي', 27: 'رعب', 10402: 'موسيقى',
  9648: 'غموض', 10749: 'رومانسي', 878: 'خيال علمي',
  10770: 'تلفزيوني', 53: 'تشويق', 10752: 'حربي', 37: 'ويسترن'
}

const tvGenres = {
  10759: 'أكشن', 16: 'أنيميشن', 35: 'كوميديا',
  80: 'جريمة', 99: 'وثائقي', 18: 'دراما',
  10751: 'عائلي', 10762: 'أطفال', 9648: 'غموض',
  10763: 'أخبار', 10764: 'واقع', 10765: 'خيال علمي',
  10766: 'دراما', 10767: 'حواري', 10768: 'حربي'
}


function createProfileUnlockToken(profile) {
  const payload = Buffer.from(JSON.stringify({
    uid: profile.user_id,
    pid: profile.id,
    exp: Date.now() + 12 * 60 * 60 * 1000
  })).toString('base64url')

  const signature = createHmac('sha256', PIN_SESSION_SECRET)
    .update(payload)
    .digest('base64url')

  return `${payload}.${signature}`
}

function verifyProfileUnlockToken(token, profile) {
  if (!PIN_SESSION_SECRET || !token || typeof token !== 'string') return false

  try {
    const parts = token.split('.')
    if (parts.length !== 2) return false

    const expected = createHmac('sha256', PIN_SESSION_SECRET)
      .update(parts[0])
      .digest()

    const received = Buffer.from(parts[1], 'base64url')

    if (received.length !== expected.length ||
        !timingSafeEqual(received, expected)) return false

    const payload = JSON.parse(
      Buffer.from(parts[0], 'base64url').toString('utf8')
    )

    return payload.uid === profile.user_id &&
      payload.pid === profile.id &&
      Number(payload.exp) > Date.now()
  } catch {
    return false
  }
}

async function getVerifiedViewerProfile(req, allowLocked = false) {
  const authorization = String(req.headers.authorization || '')
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  const profileId = String(req.headers['x-profile-id'] || '')

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !match || !profileId) {
    return null
  }

  try {
    const accessToken = match[1]

    const userResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`
      }
    })

    if (!userResponse.ok) return null

    const user = await userResponse.json()
    if (!user?.id) return null

    const profileUrl = new URL(`${SUPABASE_URL}/rest/v1/profiles`)
    profileUrl.searchParams.set('select', 'id,user_id,profile_number,is_kids')
    profileUrl.searchParams.set('id', `eq.${profileId}`)
    profileUrl.searchParams.set('user_id', `eq.${user.id}`)
    profileUrl.searchParams.set('limit', '1')

    const profileResponse = await fetch(profileUrl, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`
      }
    })

    if (!profileResponse.ok) return null

    const profiles = await profileResponse.json()
    if (!Array.isArray(profiles) || !profiles.length) return null

    const profile = profiles[0]

    if (profile.is_kids === true) return profile
    if (allowLocked) return profile

    if (![1, 2, 3].includes(Number(profile.profile_number))) return null

    // Check whether this profile actually has a PIN.
    const pinStatusResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/rpc/profile_pin_is_set`,
      {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ p_profile_id: profile.id })
      }
    )

    if (!pinStatusResponse.ok) return null

    const hasPin = await pinStatusResponse.json()

    // Profiles without a PIN can be used directly.
    if (hasPin === false) return profile

    // Profiles with a PIN still require a valid unlock token.
    if (hasPin !== true) return null

    if (!verifyProfileUnlockToken(
      String(req.headers['x-profile-unlock'] || ''),
      profile
    )) return null

    return profile
  } catch {
    return null
  }
}

app.post('/api/profile-pin/verify', async (req, res) => {
  const profileId = String(req.body?.profileId || '')
  const pin = String(req.body?.pin || '')

  if (!profileId || !/^[0-9]{4}$/.test(pin)) {
    return res.status(400).json({ error: 'PIN must contain exactly 4 digits' })
  }

  if (!PIN_SESSION_SECRET || PIN_SESSION_SECRET.length < 32 ||
      !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return res.status(500).json({ error: 'PIN service is not configured' })
  }

  try {
    const profile = await getVerifiedViewerProfile(req, true)

    if (!profile || profile.id !== profileId ||
        profile.is_kids === true ||
        ![1, 2, 3].includes(Number(profile.profile_number))) {
      return res.status(403).json({ error: 'Invalid profile' })
    }

    const authorization = String(req.headers.authorization || '')

    const rpcResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/rpc/verify_profile_pin`,
      {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: authorization,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          p_profile_id: profileId,
          p_pin: pin
        })
      }
    )

    if (!rpcResponse.ok) {
      const rpcError = await rpcResponse.text()
      console.error('PIN RPC ERROR:', rpcResponse.status, rpcError)
      return res.status(403).json({ error: 'PIN verification failed' })
    }

    const verified = await rpcResponse.json()

    if (verified !== true) {
      return res.status(401).json({ error: 'Incorrect PIN' })
    }

    return res.json({
      success: true,
      unlockToken: createProfileUnlockToken(profile)
    })
  } catch {
    return res.status(500).json({ error: 'PIN verification error' })
  }
})

const kidsMovieRatings = new Set(['G', 'PG'])
const kidsTvRatings = new Set(['TV-Y', 'TV-Y7', 'TV-G', 'TV-PG'])

async function isKidsSafe(type, id) {
  try {
    const path = type === 'movie'
      ? `movie/${id}/release_dates`
      : `tv/${id}/content_ratings`

    const response = await fetch(`https://api.themoviedb.org/3/${path}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${TOKEN}`
      }
    })

    if (!response.ok) return false

    const data = await response.json()

    if (type === 'movie') {
      const us = (data.results || []).find(item => item.iso_3166_1 === 'US')
      return Boolean(us?.release_dates?.some(item =>
        kidsMovieRatings.has(String(item.certification || '').trim().toUpperCase())
      ))
    }

    const us = (data.results || []).find(item => item.iso_3166_1 === 'US')
    return Boolean(us && kidsTvRatings.has(
      String(us.rating || '').trim().toUpperCase()
    ))
  } catch {
    return false
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, tokenConfigured: Boolean(TOKEN) })
})

app.get('/api/discover', async (req, res) => {
  if (!TOKEN) {
    return res.status(500).json({ error: 'مفتاح TMDB غير مضبوط في ملف .env' })
  }

  const requestedType = ['tv', 'anime'].includes(req.query.type)
    ? req.query.type
    : 'movie'
  const isAnime = requestedType === 'anime'
  const query = String(req.query.query || '').trim()
  const type = query ? 'multi' : (isAnime ? 'tv' : requestedType)
  const page = Math.min(500, Math.max(1, Number.parseInt(req.query.page || '1', 10) || 1))
  const year = String(req.query.year || '').trim()
  const genre = String(req.query.genre || '').trim()
  const country = String(req.query.country || '').trim().toUpperCase()

  if (year && !/^\d{4}$/.test(year)) {
    return res.status(400).json({ error: 'السنة غير صحيحة' })
  }

  if (country && !/^[A-Z]{2}$/.test(country)) {
    return res.status(400).json({ error: 'رمز البلد يجب أن يكون حرفين مثل US أو KR' })
  }

  try {
    const hasViewerCredentials = Boolean(
      req.headers.authorization || req.headers['x-profile-id']
    )
    const viewerProfile = await getVerifiedViewerProfile(req)
    if (hasViewerCredentials && !viewerProfile) {
      return res.status(403).json({ error: 'Profile locked or unauthorized' })
    }
    const isKidsProfile = viewerProfile?.is_kids === true

    const url = new URL(
      query
        ? 'https://api.themoviedb.org/3/search/multi'
        : `https://api.themoviedb.org/3/discover/${type}`
    )

    const requestedLanguage = req.query.lang === 'en' ? 'en-US' : 'ar'
    url.searchParams.set('language', requestedLanguage)
    if (query) url.searchParams.set('query', query)
    url.searchParams.set('page', String(page))
    url.searchParams.set('include_adult', 'false')

    if (!query) {
      url.searchParams.set('sort_by', 'popularity.desc')
      url.searchParams.set('include_video', 'false')
    }

    if (year) {
      url.searchParams.set(
        type === 'movie' ? 'primary_release_year' : 'first_air_date_year',
        year
      )
    }

    if (isAnime) {
      url.searchParams.set('with_original_language', 'ja')
      url.searchParams.set('with_genres', genre ? `16,${genre}` : '16')
    } else if (genre) {
      url.searchParams.set('with_genres', genre)
    }
    if (country) url.searchParams.set('with_origin_country', country)

    const response = await fetch(url, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${TOKEN}`
      }
    })

    if (!response.ok) {
      const detail = await response.text()
      throw new Error(`TMDB ${response.status}: ${detail.slice(0, 250)}`)
    }

    const data = await response.json()

    const results = (data.results || [])
      .filter(item => {
        if (!query) return true

        if (isAnime) {
          return item.media_type === 'tv' &&
            item.original_language === 'ja' &&
            (item.genre_ids || []).includes(16)
        }

        return item.media_type === 'movie' || item.media_type === 'tv'
      })
      .map(item => {
        const itemType = query ? item.media_type : (isAnime ? 'tv' : type)
        const isMovie = itemType === 'movie'
        const genreMap = isMovie ? movieGenres : tvGenres

      const date = isMovie ? item.release_date : item.first_air_date
        const title = isMovie
          ? item.title || item.original_title
          : item.name || item.original_name

        return {
          id: `${itemType}-${item.id}`,
          tmdbId: item.id,
          title: title || 'بدون عنوان',
          originalTitle: isMovie
            ? item.original_title || ''
            : item.original_name || '',
          year: date ? Number(date.slice(0, 4)) || '' : '',
          kind: isMovie ? 'فيلم' : (isAnime ? 'أنمي' : 'مسلسل'),
          genre: genreMap[(item.genre_ids || [])[0]] || 'متنوع',
          rating: Number(item.vote_average || 0).toFixed(1),
          poster: item.poster_path
            ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
            : '',
          backdrop: item.backdrop_path
            ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}`
            : '',
          desc: item.overview || (requestedLanguage === 'en-US' ? 'No description available.' : 'لا يتوفر وصف باللغة العربية.'),
          country: (item.origin_country || []).join(', ')
        }
      })

    let kidsFilteredResults = results

    if (isKidsProfile) {
      const checked = []
      const batchSize = 5

      for (let i = 0; i < results.length; i += batchSize) {
        const batch = results.slice(i, i + batchSize)
        const safeResults = await Promise.all(
          batch.map(async item => {
            const itemType = String(item.id).startsWith('tv-') ? 'tv' : 'movie'
            return await isKidsSafe(itemType, item.tmdbId) ? item : null
          })
        )
        checked.push(...safeResults.filter(Boolean))
      }

      kidsFilteredResults = checked
    }

    const hiddenIds = await readHiddenContent()
    const visibleResults = kidsFilteredResults.filter(
      item => !hiddenIds.includes(String(item.id))
    )

    res.json({
      page: data.page,
      totalPages: Math.min(data.total_pages || 1, 500),
      totalResults: data.total_results || 0,
      type,
      results: visibleResults
    })
  } catch (error) {
    console.error('TMDB discovery error:', error)
    res.status(502).json({
      error: error.message || 'فشل الاتصال بـ TMDB'
    })
  }
})




// Fetch standalone movie or TV details from TMDB
app.get('/api/details/:type/:id', async (req, res) => {
  const { type, id } = req.params

  if (!['movie', 'tv'].includes(type) || !/^\d+$/.test(id)) {
    return res.status(400).json({ error: 'Invalid media type or ID' })
  }

  if (!TOKEN) {
    return res.status(500).json({ error: 'TMDB token is missing' })
  }

  try {
    const hasViewerCredentials = Boolean(
      req.headers.authorization || req.headers['x-profile-id']
    )
    const viewerProfile = await getVerifiedViewerProfile(req)
    if (hasViewerCredentials && !viewerProfile) {
      return res.status(403).json({ error: 'Profile locked or unauthorized' })
    }

    if (viewerProfile?.is_kids === true) {
      const safeForKids = await isKidsSafe(type, id)

      if (!safeForKids) {
        return res.status(403).json({
          error: 'هذا المحتوى غير متاح في ملف الأطفال.'
        })
      }
    }

    const requestedLanguage = req.query.lang === 'en' ? 'en-US' : 'ar'
    const url = new URL(`https://api.themoviedb.org/3/${type}/${id}`)
    url.searchParams.set('language', requestedLanguage)

    const response = await fetch(url, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${TOKEN}`
      }
    })

    if (!response.ok) {
      return res.status(response.status === 404 ? 404 : 502).json({
        error: response.status === 404
          ? 'العمل غير موجود'
          : 'فشل جلب تفاصيل العمل من TMDB'
      })
    }

    const item = await response.json()
    const isMovie = type === 'movie'
    const date = isMovie ? item.release_date : item.first_air_date
    const genreMap = isMovie ? movieGenres : tvGenres

    const fetchExtra = async (path, language = requestedLanguage) => {
      try {
        const extraUrl = new URL(`https://api.themoviedb.org/3/${type}/${id}/${path}`)
        extraUrl.searchParams.set('language', language)
        const extraResponse = await fetch(extraUrl, {
          headers: {
            accept: 'application/json',
            Authorization: `Bearer ${TOKEN}`
          }
        })
        if (!extraResponse.ok) {
          console.error(`TMDB ${path} error:`, extraResponse.status, await extraResponse.text())
          return {}
        }
        return await extraResponse.json()
      } catch (error) {
        console.error(`TMDB ${path} request failed:`, error)
        return {}
      }
    }

    const [credits, similarData, recommendationsData, externalIds, videosAr, videosEn] = await Promise.all([
      fetchExtra('credits'),
      fetchExtra('similar'),
      fetchExtra('recommendations'),
      fetchExtra('external_ids'),
      fetchExtra('videos', 'ar'),
      fetchExtra('videos', 'en-US')
    ])

    const trailerCandidates = [
      ...(videosAr.results || []),
      ...(videosEn.results || [])
    ].filter(video =>
      video.site === 'YouTube' &&
      video.type === 'Trailer' &&
      video.key
    )

    trailerCandidates.sort((a, b) =>
      Number(Boolean(b.official)) - Number(Boolean(a.official))
    )

    const trailer = trailerCandidates.length
      ? {
          key: trailerCandidates[0].key,
          name: trailerCandidates[0].name || 'Official Trailer',
          official: Boolean(trailerCandidates[0].official)
        }
      : null


    const mapRelated = media => {
      const mediaDate = isMovie ? media.release_date : media.first_air_date
      return {
        id: `${type}-${media.id}`,
        tmdbId: media.id,
        title: isMovie
          ? media.title || media.original_title || ''
          : media.name || media.original_name || '',
        year: mediaDate ? Number(mediaDate.slice(0, 4)) || '' : '',
        kind: isMovie ? 'فيلم' : 'مسلسل',
        genre: (media.genre_ids || [])
          .map(genreId => genreMap[genreId] || '')
          .filter(Boolean)
          .join('، '),
        rating: Number(media.vote_average || 0).toFixed(1),
        poster: media.poster_path
          ? `https://image.tmdb.org/t/p/w500${media.poster_path}`
          : '',
        desc: media.overview || ''
      }
    }

    const relatedFilter = media =>
      media.id && media.id !== item.id && media.poster_path

    const similarTitles = (recommendationsData.results || [])
      .concat(similarData.results || [])
      .filter(relatedFilter)

    const uniqueSimilar = [...new Map(
      similarTitles.map(media => [media.id, media])
    ).values()].slice(0, 12).map(mapRelated)


    let franchiseRecommendations = []

    if (isMovie) {
      try {
        let collectionId = item.belongs_to_collection?.id

        // Fallback: search for the collection if TMDB did not provide its ID
        if (!collectionId) {
          const searchUrl = new URL(
            'https://api.themoviedb.org/3/search/collection'
          )
          searchUrl.searchParams.set(
            'query',
            /harry potter/i.test(
              item.original_title || item.title || ''
            )
              ? 'Harry Potter'
              : (item.original_title || item.title || '')
          )
          searchUrl.searchParams.set('language', 'en-US')

          const searchResponse = await fetch(searchUrl, {
            headers: {
              accept: 'application/json',
              Authorization: `Bearer ${TOKEN}`
            }
          })

          if (searchResponse.ok) {
            const searchData = await searchResponse.json()
            const collections = searchData.results || []

            const match = collections.find(collection =>
              /harry potter/i.test(collection.name || '')
            ) || collections[0]

            collectionId = match?.id
          }
        }

        if (collectionId) {
          const collectionUrl = new URL(
            `https://api.themoviedb.org/3/collection/${collectionId}`
          )
          collectionUrl.searchParams.set('language', requestedLanguage)

          const collectionResponse = await fetch(collectionUrl, {
            headers: {
              accept: 'application/json',
              Authorization: `Bearer ${TOKEN}`
            }
          })

          if (collectionResponse.ok) {
            const collection = await collectionResponse.json()

            franchiseRecommendations = (collection.parts || [])
              .filter(relatedFilter)
              .sort((a, b) =>
                (a.release_date || '').localeCompare(b.release_date || '')
              )
              .slice(0, 12)
              .map(mapRelated)

            console.log(
              'TMDB collection:',
              collection.name,
              'Movies:',
              franchiseRecommendations.length
            )
          }
        } else {
          console.log('TMDB collection not found for:', item.title)
        }
      } catch (error) {
        console.error('TMDB collection error:', error)
      }
    }

    let genreRecommendations = []

    const genreIds = (item.genres || [])
      .map(g => g.id)
      .filter(Boolean)

    if (genreIds.length) {
      try {
        const discoverUrl = new URL(
          `https://api.themoviedb.org/3/discover/${type}`
        )
        discoverUrl.searchParams.set('language', requestedLanguage)
        discoverUrl.searchParams.set('with_genres', genreIds.join(','))
        discoverUrl.searchParams.set('sort_by', 'popularity.desc')
        discoverUrl.searchParams.set('page', '1')

        const discoverResponse = await fetch(discoverUrl, {
          headers: {
            accept: 'application/json',
            Authorization: `Bearer ${TOKEN}`
          }
        })

        if (discoverResponse.ok) {
          const discoverData = await discoverResponse.json()
          genreRecommendations = (discoverData.results || [])
            .filter(relatedFilter)
            .slice(0, 12)
            .map(mapRelated)
        }
      } catch (error) {
        console.error('TMDB genre recommendations error:', error)
      }
    }

    const cast = (credits.cast || []).slice(0, 12).map(person => ({
      id: person.id,
      name: person.name || '',
      character: person.character || '',
      profile: person.profile_path
        ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
        : ''
    }))

    const directorList = [
      ...(item.created_by || []),
      ...(credits.crew || []).filter(person =>
        person.job === 'Director' || person.job === 'Series Director'
      )
    ]

    const seenDirectors = new Set()
    const directors = directorList
      .filter(person => {
        if (!person.id || seenDirectors.has(person.id)) return false
        seenDirectors.add(person.id)
        return true
      })
      .slice(0, 6)
      .map(person => ({
        id: person.id,
        name: person.name || '',
        profile: person.profile_path
          ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
          : ''
      }))

    const recommendations = uniqueSimilar

    // TVmaze enrichment for TV shows using the IMDb ID
    let tvmaze = null

    if (!isMovie && externalIds.imdb_id) {
      try {
        const tvmazeResponse = await fetch(
          `https://api.tvmaze.com/lookup/shows?imdb=${encodeURIComponent(externalIds.imdb_id)}`,
          {
            headers: { accept: 'application/json' },
            signal: AbortSignal.timeout(6000)
          }
        )

        if (tvmazeResponse.ok) {
          const show = await tvmazeResponse.json()

          tvmaze = {
            id: show.id || null,
            url: show.url || '',
            name: show.name || '',
            rating: Number(show.rating?.average || 0),
            status: show.status || '',
            premiered: show.premiered || '',
            ended: show.ended || '',
            genres: show.genres || [],
            summary: String(show.summary || '')
              .replace(/<[^>]*>/g, ' ')
              .replace(/\\s+/g, ' ')
              .trim(),
            image: show.image?.original || show.image?.medium || '',
            network: show.network?.name || show.webChannel?.name || ''
          }
        }
      } catch (error) {
        console.error('TVmaze lookup unavailable:', error.message)
      }
    }

    res.json({
      id: `${type}-${item.id}`,
      trailer,
      tmdbId: item.id,
      imdbId: externalIds.imdb_id || null,
      tvmaze,
      title: isMovie
        ? item.title || item.original_title
        : item.name || item.original_name,
      originalTitle: isMovie
        ? item.original_title || ''
        : item.original_name || '',
      year: date ? Number(date.slice(0, 4)) || '' : '',
      kind: isMovie ? 'فيلم' : 'مسلسل',
      genre: (item.genres || [])
        .map(g => genreMap[g.id] || g.name)
        .filter(Boolean)
        .join('، ') || 'متنوع',
      rating: Number(item.vote_average || 0).toFixed(1),
      poster: item.poster_path
        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
        : '',
      backdrop: item.backdrop_path
        ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}`
        : '',
      desc: item.overview || (requestedLanguage === 'en-US' ? 'No description available.' : 'لا يتوفر وصف باللغة العربية.'),
      country: (item.origin_country || item.production_countries?.map(c => c.iso_3166_1) || []).join(', '),
      runtime: item.runtime || null,
      seasonsCount: item.number_of_seasons || null,
      episodesCount: item.number_of_episodes || null,
        cast,
        directors,
        recommendations,
        franchiseRecommendations,
        genreRecommendations
    })
  } catch (error) {
    console.error('TMDB details error:', error)
    res.status(502).json({ error: 'فشل الاتصال بـ TMDB' })
  }
})


// Stremio add-on stream aggregation
const stremioImdbCache = new Map()

app.get('/api/stremio/streams/:type/:id', async (req, res) => {
  const { type, id } = req.params


  const hasViewerCredentials = Boolean(
    req.headers.authorization || req.headers['x-profile-id']
  )
  const viewerProfile = await getVerifiedViewerProfile(req)
  if (hasViewerCredentials && !viewerProfile) {
    return res.status(403).json({
      error: 'Profile locked or unauthorized',
      streams: []
    })
  }

  if (!['movie', 'tv'].includes(type) || !/^\d+$/.test(id)) {
    return res.status(400).json({ error: 'Invalid media type or ID', streams: [] })
  }

  const season = Number.parseInt(req.query.season || '1', 10)
  const episode = Number.parseInt(req.query.episode || '1', 10)

  if (type === 'tv' && (
    !Number.isInteger(season) || season < 1 || season > 100 ||
    !Number.isInteger(episode) || episode < 1 || episode > 1000
  )) {
    return res.status(400).json({ error: 'Invalid season or episode', streams: [] })
  }

  if (!TOKEN) {
    return res.status(500).json({ error: 'TMDB token is missing', streams: [] })
  }

  const savedAddons = await readStremioAddons()
  const addonUrls = (savedAddons !== null
    ? savedAddons.filter(item => item && item.enabled && typeof item.url === 'string').map(item => item.url)
    : String(process.env.STREMIO_ADDON_MANIFESTS || '').split(/[\n,]/).map(value => value.trim()).filter(Boolean)
  ).slice(0, 50)

  if (!addonUrls.length) {
    return res.json({
      imdbId: null,
      streams: [],
      addonsConfigured: 0,
      message: 'لم تتم إضافة أي إضافات Stremio بعد.'
    })
  }

  try {
    const cacheKey = `${type}:${id}`
    let cached = stremioImdbCache.get(cacheKey)
    let imdbId

    if (cached && cached.expiresAt > Date.now()) {
      imdbId = cached.imdbId
    } else {
      const externalUrl = new URL(
        `https://api.themoviedb.org/3/${type}/${id}/external_ids`
      )

      const externalResponse = await fetch(externalUrl, {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${TOKEN}`
        },
        signal: AbortSignal.timeout(10000)
      })

      if (!externalResponse.ok) {
        return res.status(502).json({
          error: 'تعذر الحصول على IMDb ID من TMDB',
          streams: []
        })
      }

      const externalData = await externalResponse.json()
      imdbId = externalData.imdb_id || null

      stremioImdbCache.set(cacheKey, {
        imdbId,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000
      })
    }

    if (!imdbId || !/^tt\d+$/.test(imdbId)) {
      return res.json({
        imdbId: null,
        streams: [],
        addonsConfigured: addonUrls.length,
        message: 'لا يتوفر IMDb ID لهذا العمل.'
      })
    }

    const stremioType = type === 'tv' ? 'series' : 'movie'
    const streamId = type === 'tv'
      ? `${imdbId}:${season}:${episode}`
      : imdbId

    const results = await Promise.allSettled(addonUrls.map(async rawUrl => {
      const manifestUrl = new URL(rawUrl)

      if (
        manifestUrl.protocol !== 'https:' ||
        !/\/manifest\.json\/?$/i.test(manifestUrl.pathname) ||
        !manifestUrl.hostname ||
        manifestUrl.hostname === 'localhost'
      ) {
        throw new Error('Invalid manifest URL')
      }

      const manifestResponse = await fetch(manifestUrl, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
        redirect: 'error'
      })

      if (!manifestResponse.ok) throw new Error('Manifest unavailable')

      const manifest = await manifestResponse.json()
      const resources = Array.isArray(manifest.resources) ? manifest.resources : []

      const streamResource = resources.find(resource =>
        (typeof resource === 'string' ? resource : resource?.name) === 'stream'
      )

      if (!streamResource) return []

      const resourceTypes = typeof streamResource === 'object'
        ? streamResource.types
        : manifest.types

      if (Array.isArray(resourceTypes) && !resourceTypes.includes(stremioType)) {
        return []
      }

      const prefixes = typeof streamResource === 'object'
        ? streamResource.idPrefixes
        : manifest.idPrefixes

      if (Array.isArray(prefixes) && !prefixes.some(prefix => imdbId.startsWith(prefix))) {
        return []
      }

      const streamUrl = new URL(manifestUrl)
      streamUrl.pathname = manifestUrl.pathname.replace(
        /manifest\.json\/?$/i,
        `stream/${stremioType}/${streamId}.json`
      )

      const streamResponse = await fetch(streamUrl, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(12000),
        redirect: 'error'
      })

      if (!streamResponse.ok) return []

      const data = await streamResponse.json()
      const streams = Array.isArray(data.streams) ? data.streams : []

      return streams
        .map(item => {
          const directUrl = typeof item.url === 'string' &&
            item.url.startsWith('https://') ? item.url : null

          const externalUrl = typeof item.externalUrl === 'string' &&
            item.externalUrl.startsWith('https://') ? item.externalUrl : null

          const sourceUrl = directUrl || externalUrl
          if (!sourceUrl) return null

          return {
            name: String(item.name || manifest.name || 'Stremio source').slice(0, 100),
            title: String(item.title || '').slice(0, 300),
            url: sourceUrl,
            kind: directUrl ? 'direct' : 'external',
            addon: String(manifest.name || 'Stremio Add-on').slice(0, 100)
          }
        })
        .filter(Boolean)
    }))

    const streams = results
      .filter(result => result.status === 'fulfilled')
      .flatMap(result => result.value)
      .slice(0, 200)

    res.json({
      imdbId,
      streams,
      addonsConfigured: addonUrls.length,
      message: streams.length ? '' : 'لم يتم العثور على مصادر HTTPS متوافقة.'
    })
  } catch (error) {
    console.error('Stremio streams error:', error.message)
    res.status(502).json({
      error: 'تعذر الاتصال بإضافات Stremio',
      streams: []
    })
  }
})

// Automatic homepage sections with a 24-hour cache
const homepageCache = new Map()
const HOMEPAGE_CACHE_DURATION = 24 * 60 * 60 * 1000

app.get('/api/homepage', async (req, res) => {
  if (!TOKEN) {
    return res.status(500).json({ error: 'TMDB token is missing' })
  }

  try {
    const language = req.query.language === 'en' ? 'en-US' : 'ar'
    const hasViewerCredentials = Boolean(
      req.headers.authorization || req.headers['x-profile-id']
    )
    const viewerProfile = await getVerifiedViewerProfile(req)
    if (hasViewerCredentials && !viewerProfile) {
      return res.status(403).json({ error: 'Profile locked or unauthorized' })
    }
    const isKidsProfile = viewerProfile?.is_kids === true
    const cacheKey = `${language}:${isKidsProfile ? 'kids' : 'normal'}`
    let cachedHomepage = homepageCache.get(cacheKey)

    if (req.query.refresh === '1' || !cachedHomepage || Date.now() >= cachedHomepage.expiresAt) {
      const today = new Date().toISOString().slice(0, 10)
      const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        .toISOString().slice(0, 10)

      async function fetchTmdb(path, requestedLanguage = language) {
        const url = new URL(`https://api.themoviedb.org/3/${path}`)
        url.searchParams.set('language', requestedLanguage)
        url.searchParams.set('include_adult', 'false')

        const response = await fetch(url, {
          headers: {
            accept: 'application/json',
            Authorization: `Bearer ${TOKEN}`
          }
        })

        if (!response.ok) {
          throw new Error(`TMDB ${response.status}`)
        }

        const data = await response.json()
        return data.results || []
      }

      function normalize(item, type) {
        if (!item || !['movie', 'tv'].includes(type)) return null

        const date = type === 'movie'
          ? item.release_date
          : item.first_air_date

        const title = type === 'movie'
          ? item.title || item.original_title
          : item.name || item.original_name

        const genreMap = type === 'movie' ? movieGenres : tvGenres

        return {
          id: `${type}-${item.id}`,
          tmdbId: item.id,
          title: title || 'بدون عنوان',
          originalTitle: type === 'movie'
            ? item.original_title || ''
            : item.original_name || '',
          year: date ? Number(date.slice(0, 4)) || '' : '',
          kind: type === 'movie' ? 'فيلم' : 'مسلسل',
          genre: genreMap[(item.genre_ids || [])[0]] || 'متنوع',
          rating: Number(item.vote_average || 0).toFixed(1),
          popularity: Number(item.popularity || 0),
          poster: item.poster_path
            ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
            : '',
          backdrop: item.backdrop_path
            ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}`
            : '',
          desc: item.overview || 'لا يتوفر وصف باللغة العربية.',
          country: (item.origin_country || []).join(', ')
        }
      }

      async function fetchTyped(path, type, requestedLanguage = language) {
        const results = await fetchTmdb(path, requestedLanguage)
        return results.map(item => normalize(item, type)).filter(Boolean)
      }

      let [
        trendingRaw,
        animeMovies,
        animeShows,
        popularMovies,
        popularShows,
        ratedMovies,
        ratedShows
      ] = await Promise.all([
        fetchTmdb('trending/all/week'),
        fetchTyped('discover/movie?with_genres=16&with_original_language=ja&sort_by=popularity.desc&page=1', 'movie'),
        fetchTyped('discover/tv?with_genres=16&with_original_language=ja&sort_by=popularity.desc&page=1', 'tv'),
        fetchTyped('movie/popular?page=1', 'movie'),
        fetchTyped('tv/popular?page=1', 'tv'),
        fetchTyped('movie/top_rated?page=1', 'movie'),
        fetchTyped('tv/top_rated?page=1', 'tv')
      ])

      let trending = trendingRaw
        .map(item => normalize(item, item.media_type))
        .filter(Boolean)

      if (language === 'ar') {
        const [
          trendingEnglishRaw,
          animeMoviesEnglish,
          animeShowsEnglish,
          popularMoviesEnglish,
          popularShowsEnglish,
          ratedMoviesEnglish,
          ratedShowsEnglish
        ] = await Promise.all([
          fetchTmdb('trending/all/week', 'en-US'),
          fetchTyped('discover/movie?with_genres=16&with_original_language=ja&sort_by=popularity.desc&page=1', 'movie', 'en-US'),
          fetchTyped('discover/tv?with_genres=16&with_original_language=ja&sort_by=popularity.desc&page=1', 'tv', 'en-US'),
          fetchTyped('movie/popular?page=1', 'movie', 'en-US'),
          fetchTyped('tv/popular?page=1', 'tv', 'en-US'),
          fetchTyped('movie/top_rated?page=1', 'movie', 'en-US'),
          fetchTyped('tv/top_rated?page=1', 'tv', 'en-US')
        ])

        const trendingEnglish = trendingEnglishRaw
          .map(item => normalize(item, item.media_type))
          .filter(Boolean)

        function applyEnglishPosterFallback(items, englishItems) {
          const posters = new Map(englishItems.map(item => [item.id, item.poster]))
          return items.map(item => ({
            ...item,
            poster: item.poster || posters.get(item.id) || ''
          }))
        }

        trending = applyEnglishPosterFallback(trending, trendingEnglish)
        animeMovies = applyEnglishPosterFallback(animeMovies, animeMoviesEnglish)
        animeShows = applyEnglishPosterFallback(animeShows, animeShowsEnglish)
        popularMovies = applyEnglishPosterFallback(popularMovies, popularMoviesEnglish)
        popularShows = applyEnglishPosterFallback(popularShows, popularShowsEnglish)
        ratedMovies = applyEnglishPosterFallback(ratedMovies, ratedMoviesEnglish)
        ratedShows = applyEnglishPosterFallback(ratedShows, ratedShowsEnglish)
      }

      cachedHomepage = {
        expiresAt: Date.now() + HOMEPAGE_CACHE_DURATION,
        data: {
          featured: trending.filter(item => item.id.startsWith('movie-')),
          latest: [...animeMovies, ...animeShows]
            .sort((a, b) => b.popularity - a.popularity),
          popular: popularMovies.sort((a, b) => b.popularity - a.popularity),
          series: popularShows.sort((a, b) => b.popularity - a.popularity),
          topRated: ratedMovies.sort((a, b) => Number(b.rating) - Number(a.rating)),
          updatedAt: new Date().toISOString()
        }
      }
      if (isKidsProfile) {
        const safetyChecks = new Map()

        async function checkHomepageItem(item) {
          const itemType = String(item.id).startsWith('tv-') ? 'tv' : 'movie'
          const key = `${itemType}:${item.tmdbId}`

          if (!safetyChecks.has(key)) {
            safetyChecks.set(key, isKidsSafe(itemType, item.tmdbId))
          }

          return safetyChecks.get(key)
        }

        for (const section of ['featured', 'latest', 'popular', 'series', 'topRated']) {
          const items = cachedHomepage.data[section] || []
          const safeItems = []

          for (let i = 0; i < items.length; i += 5) {
            const batch = items.slice(i, i + 5)
            const results = await Promise.all(
              batch.map(async item => ({
                item,
                safe: await checkHomepageItem(item)
              }))
            )

            safeItems.push(...results.filter(result => result.safe).map(result => result.item))
          }

          cachedHomepage.data[section] = safeItems
        }
      }

      homepageCache.set(cacheKey, cachedHomepage)
    }

    const hiddenIds = await readHiddenContent()
    const sections = {}

    for (const [key, list] of Object.entries(cachedHomepage.data)) {
      sections[key] = Array.isArray(list)
        ? list.filter(item => !hiddenIds.includes(String(item.id)))
        : list
    }

    res.set('Cache-Control', 'no-store')
    res.json({
      ...sections,
      cached: Date.now() < cachedHomepage.expiresAt
    })
  } catch (error) {
    console.error('Homepage sections error:', error)
    res.status(502).json({
      error: error.message || 'Failed to load homepage sections'
    })
  }
})

app.get('/api/watch/:type/:id', async (req, res) => {
  if (!TOKEN) {
    return res.status(500).json({ error: 'TMDB token is missing' })
  }

  const type = req.params.type === 'tv' ? 'tv' :
               req.params.type === 'movie' ? 'movie' : null

  const id = String(req.params.id)
  const region = String(req.query.region || 'DZ').toUpperCase()

  if (!type || !/^\d+$/.test(id)) {
    return res.status(400).json({ error: 'Invalid movie or TV ID' })
  }

  if (!/^[A-Z]{2}$/.test(region)) {
    return res.status(400).json({ error: 'Invalid country code' })
  }

  try {
    const hasViewerCredentials = Boolean(
      req.headers.authorization || req.headers['x-profile-id']
    )
    const viewerProfile = await getVerifiedViewerProfile(req)
    if (hasViewerCredentials && !viewerProfile) {
      return res.status(403).json({ error: 'Profile locked or unauthorized' })
    }

    if (viewerProfile?.is_kids === true) {
      const safeForKids = await isKidsSafe(type, id)

      if (!safeForKids) {
        return res.status(403).json({
          error: 'المشاهدة غير متاحة لهذا المحتوى في ملف الأطفال.'
        })
      }
    }

    const url = `https://api.themoviedb.org/3/${type}/${id}/watch/providers`

    const response = await fetch(url, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${TOKEN}`
      }
    })

    if (!response.ok) {
      throw new Error(`TMDB error: ${response.status}`)
    }

    const data = await response.json()
    const availability = data.results?.[region] || {}

    res.json({
      region,
      available: Boolean(data.results?.[region]),
      link: availability.link || '',
      flatrate: availability.flatrate || [],
      free: availability.free || [],
      ads: availability.ads || [],
      rent: availability.rent || [],
      buy: availability.buy || [],
      attribution: 'Streaming availability powered by JustWatch'
    })
  } catch (error) {
    console.error('Watch providers error:', error)
    res.status(502).json({ error: error.message })
  }
})


const VIDEO_DB = new URL('./data/videos.json', import.meta.url)

async function readVideos() {
  try {
    return JSON.parse(await readFile(VIDEO_DB, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return {}
    throw error
  }
}

async function saveVideos(data) {
  const temp = new URL('./data/videos.tmp', import.meta.url)
  await writeFile(temp, JSON.stringify(data, null, 2), { mode: 0o600 })
  await rename(temp, VIDEO_DB)
}


const HIDDEN_CONTENT_DB = new URL('./data/hidden-content.json', import.meta.url)

async function readHiddenContent() {
  try {
    const data = JSON.parse(await readFile(HIDDEN_CONTENT_DB, 'utf8'))
    return Array.isArray(data) ? data : []
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

async function saveHiddenContent(data) {
  const temp = new URL('./data/hidden-content.tmp', import.meta.url)
  await writeFile(temp, JSON.stringify(data, null, 2), { mode: 0o600 })
  await rename(temp, HIDDEN_CONTENT_DB)
}



// Stremio add-ons database
const STREMIO_ADDONS_DB = new URL('./data/stremio-addons.json', import.meta.url)

async function readStremioAddons() {
  try {
    const data = JSON.parse(await readFile(STREMIO_ADDONS_DB, 'utf8'))
    return Array.isArray(data) ? data : []
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

async function saveStremioAddons(data) {
  const temp = new URL('./data/stremio-addons.tmp', import.meta.url)
  await writeFile(temp, JSON.stringify(data, null, 2), { mode: 0o600 })
  await rename(temp, STREMIO_ADDONS_DB)
}

function validateStremioManifestUrl(value) {
  try {
    const url = new URL(String(value || '').trim())
    const host = url.hostname.toLowerCase()

    if (
      url.protocol !== 'https:' ||
      url.username || url.password ||
      !/\/manifest\.json\/?$/i.test(url.pathname) ||
      !host ||
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
      host.startsWith('[')
    ) return null

    url.hash = ''
    return url
  } catch {
    return null
  }
}

async function inspectStremioManifest(rawUrl) {
  const url = validateStremioManifestUrl(rawUrl)
  if (!url) throw new Error('رابط Manifest غير صالح. يجب أن يكون HTTPS وينتهي بـ /manifest.json')

  const response = await fetch(url, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
    redirect: 'error'
  })

  if (!response.ok) throw new Error('تعذر الوصول إلى Manifest')

  const manifest = await response.json()
  const resources = Array.isArray(manifest.resources) ? manifest.resources : []
  const hasStream = resources.some(resource =>
    (typeof resource === 'string' ? resource : resource?.name) === 'stream'
  )

  if (!hasStream) throw new Error('هذه الإضافة لا توفر مورد stream')

  return {
    url: url.toString(),
    name: String(manifest.name || manifest.id || 'Stremio Add-on').slice(0, 100)
  }
}

// MOVIES7U Analytics
const ANALYTICS_DB = new URL('./data/analytics.json', import.meta.url)
const activeVisitors = new Map()
const visitorSessions = new Map()
let analyticsSaveQueue = Promise.resolve()

function analyticsDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Algiers',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date)
}

async function readAnalytics() {
  try {
    const data = JSON.parse(await readFile(ANALYTICS_DB, 'utf8'))
    return {
      totalVisits: Number(data.totalVisits) || 0,
      totalPageViews: Number(data.totalPageViews) || 0,
      days: data.days && typeof data.days === 'object' ? data.days : {}
    }
  } catch (error) {
    if (error.code === 'ENOENT') {
      return { totalVisits: 0, totalPageViews: 0, days: {} }
    }
    throw error
  }
}

function saveAnalytics(data) {
  analyticsSaveQueue = analyticsSaveQueue.then(async () => {
    const temp = new URL('./data/analytics.tmp', import.meta.url)
    await writeFile(temp, JSON.stringify(data, null, 2), { mode: 0o600 })
    await rename(temp, ANALYTICS_DB)
  })
  return analyticsSaveQueue
}

const ADMIN_COOKIE = 'movies7u_admin_session'
const SESSION_DURATION = 8 * 60 * 60 * 1000
const adminSessions = new Map()
const loginAttempts = new Map()

function hashSession(token) {
  return createHash('sha256').update(token).digest('hex')
}

function getAdminToken(req) {
  const cookies = String(req.headers.cookie || '').split(';')
  const entry = cookies.find(item => item.trim().startsWith(ADMIN_COOKIE + '='))
  return entry ? entry.trim().slice(ADMIN_COOKIE.length + 1) : ''
}

function validAdmin(req) {
  const token = getAdminToken(req)
  if (!token) return false

  const key = hashSession(token)
  const session = adminSessions.get(key)

  if (!session || session.expiresAt < Date.now()) {
    adminSessions.delete(key)
    return false
  }

  return true
}

function adminCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api',
    maxAge: SESSION_DURATION
  }
}

app.post('/api/admin/login', (req, res) => {
  const expected = process.env.ADMIN_PASSWORD || ''
  const supplied = String(req.body?.password || '')

  if (!expected) {
    return res.status(503).json({ error: 'Admin password is not configured' })
  }

  const ip = req.ip || 'unknown'
  const attempt = loginAttempts.get(ip) || { count: 0, blockedUntil: 0 }

  if (attempt.blockedUntil > Date.now()) {
    return res.status(429).json({ error: 'Too many attempts. Try again later.' })
  }

  const a = Buffer.from(expected)
  const b = Buffer.from(supplied)
  const correct = b.length > 0 && a.length === b.length && timingSafeEqual(a, b)

  if (!correct) {
    attempt.count += 1

    if (attempt.count >= 5) {
      attempt.count = 0
      attempt.blockedUntil = Date.now() + 15 * 60 * 1000
    }

    loginAttempts.set(ip, attempt)
    return res.status(401).json({ error: 'Invalid admin password' })
  }

  loginAttempts.delete(ip)

  const token = randomBytes(32).toString('base64url')
  adminSessions.set(hashSession(token), {
    expiresAt: Date.now() + SESSION_DURATION
  })

  res.cookie(ADMIN_COOKIE, token, adminCookieOptions())
  res.json({ ok: true })
})

app.get('/api/admin/session', (req, res) => {
  res.set('Cache-Control', 'no-store')
  res.json({ authenticated: validAdmin(req) })
})

app.post('/api/admin/logout', (req, res) => {
  const token = getAdminToken(req)

  if (token) {
    adminSessions.delete(hashSession(token))
  }

  res.clearCookie(ADMIN_COOKIE, adminCookieOptions())
  res.json({ ok: true })
})



// Admin: manage Stremio add-ons
app.get('/api/admin/stremio-addons', async (req, res) => {
  if (!validAdmin(req)) return res.status(401).json({ error: 'Admin authentication failed' })
  try {
    const addons = await readStremioAddons()
    res.set('Cache-Control', 'no-store')
    res.json({ addons: addons || [] })
  } catch {
    res.status(500).json({ error: 'تعذر قراءة إضافات Stremio' })
  }
})

app.post('/api/admin/stremio-addons', async (req, res) => {
  if (!validAdmin(req)) return res.status(401).json({ error: 'Admin authentication failed' })

  try {
    const inspected = await inspectStremioManifest(req.body?.url)
    const addons = (await readStremioAddons()) || []
    const existing = addons.find(item => item.url === inspected.url)

    if (existing) {
      return res.status(409).json({ error: 'هذه الإضافة موجودة بالفعل', addons })
    }

    const addon = {
      id: randomUUID(),
      name: inspected.name,
      url: inspected.url,
      enabled: true,
      createdAt: new Date().toISOString()
    }

    addons.push(addon)
    await saveStremioAddons(addons)
    res.status(201).json({ ok: true, addon, addons })
  } catch (error) {
    res.status(400).json({ error: error.message || 'فشل فحص الإضافة' })
  }
})

app.patch('/api/admin/stremio-addons/:id', async (req, res) => {
  if (!validAdmin(req)) return res.status(401).json({ error: 'Admin authentication failed' })

  try {
    const addons = (await readStremioAddons()) || []
    const addon = addons.find(item => item.id === req.params.id)
    if (!addon) return res.status(404).json({ error: 'الإضافة غير موجودة' })

    addon.enabled = req.body?.enabled === true
    await saveStremioAddons(addons)
    res.json({ ok: true, addons })
  } catch {
    res.status(500).json({ error: 'تعذر حفظ حالة الإضافة' })
  }
})

app.delete('/api/admin/stremio-addons/:id', async (req, res) => {
  if (!validAdmin(req)) return res.status(401).json({ error: 'Admin authentication failed' })

  try {
    const addons = (await readStremioAddons()) || []
    const updated = addons.filter(item => item.id !== req.params.id)
    if (updated.length === addons.length) {
      return res.status(404).json({ error: 'الإضافة غير موجودة' })
    }

    await saveStremioAddons(updated)
    res.json({ ok: true, addons: updated })
  } catch {
    res.status(500).json({ error: 'تعذر حذف الإضافة' })
  }
})

app.get('/api/admin/content-search', async (req, res) => {
  if (!validAdmin(req)) {
    return res.status(401).json({ error: 'Admin authentication failed' })
  }

  const type = String(req.query.type || '')
  const query = String(req.query.query || '').trim()

  if (!['movie', 'tv'].includes(type) || query.length < 2 || query.length > 100) {
    return res.status(400).json({ error: 'Invalid search parameters' })
  }

  if (!TOKEN) {
    return res.status(500).json({ error: 'TMDB token is not configured' })
  }

  try {
    const url = new URL(`https://api.themoviedb.org/3/search/${type}`)
    url.searchParams.set('query', query)
    url.searchParams.set('language', 'ar')
    url.searchParams.set('page', '1')
    url.searchParams.set('include_adult', 'false')

    const response = await fetch(url, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${TOKEN}`
      }
    })

    if (!response.ok) {
      throw new Error(`TMDB error: ${response.status}`)
    }

    const data = await response.json()

    const results = (data.results || []).map(item => {
      const isMovie = type === 'movie'
      const date = isMovie ? item.release_date : item.first_air_date

      return {
        id: `${type}-${item.id}`,
        tmdbId: item.id,
        title: isMovie
          ? item.title || item.original_title || 'بدون عنوان'
          : item.name || item.original_name || 'بدون عنوان',
        originalTitle: isMovie
          ? item.original_title || ''
          : item.original_name || '',
        year: date ? Number(date.slice(0, 4)) || '' : '',
        poster: item.poster_path
          ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
          : '',
        rating: Number(item.vote_average || 0).toFixed(1)
      }
    })

    res.set('Cache-Control', 'no-store')
    res.json({ results, totalResults: data.total_results || 0 })
  } catch (error) {
    console.error('Admin content search error:', error)
    res.status(502).json({ error: 'TMDB search failed' })
  }
})

app.get('/api/hidden-content', async (_req, res) => {
  try {
    res.set('Cache-Control', 'no-store')
    res.json({ hiddenIds: await readHiddenContent() })
  } catch (error) {
    console.error('Read public hidden content error:', error)
    res.status(500).json({ error: 'Could not read hidden content' })
  }
})
app.get('/api/admin/hidden-content', async (req, res) => {
  if (!validAdmin(req)) {
    return res.status(401).json({ error: 'Admin authentication failed' })
  }

  try {
    res.set('Cache-Control', 'no-store')
    res.json({ hiddenIds: await readHiddenContent() })
  } catch (error) {
    console.error('Read hidden content error:', error)
    res.status(500).json({ error: 'Could not read hidden content' })
  }
})

app.post('/api/admin/hidden-content', async (req, res) => {
  if (!validAdmin(req)) {
    return res.status(401).json({ error: 'Admin authentication failed' })
  }

  const { type, id, hidden } = req.body || {}

  if (!validVideoId(String(type), String(id)) || typeof hidden !== 'boolean') {
    return res.status(400).json({ error: 'Invalid content data' })
  }

  try {
    const key = `${type}-${id}`
    const data = await readHiddenContent()
    const updated = hidden
      ? [...new Set([...data, key])]
      : data.filter(item => item !== key)

    await saveHiddenContent(updated)
    res.json({ ok: true, hiddenIds: updated })
  } catch (error) {
    console.error('Update hidden content error:', error)
    res.status(500).json({ error: 'Could not update hidden content' })
  }
})

function validVideoId(type, id) {
  return ['movie', 'tv'].includes(type) && /^\d+$/.test(id)
}

app.get('/api/videos/:type/:id', async (req, res) => {
  const { type, id } = req.params
  if (!validVideoId(type, id)) {
    return res.status(400).json({ error: 'Invalid video ID' })
  }

  try {
    const data = await readVideos()
    res.json({ sources: data[`${type}-${id}`] || [] })
  } catch (error) {
    console.error('Read video sources error:', error)
    res.status(500).json({ error: 'Could not read video sources' })
  }
})

app.post('/api/admin/videos', async (req, res) => {
  if (!validAdmin(req)) {
    return res.status(401).json({ error: 'Admin authentication failed' })
  }

  const { type, id, name, url } = req.body || {}
  if (!validVideoId(String(type), String(id))) {
    return res.status(400).json({ error: 'Invalid movie or TV ID' })
  }

  let parsed
  try {
    parsed = new URL(String(url || ''))
  } catch {
    return res.status(400).json({ error: 'Invalid video URL' })
  }

  if (
    parsed.protocol !== 'https:' ||
    !/\.(mp4|m3u8)$/i.test(parsed.pathname) ||
    parsed.username || parsed.password
  ) {
    return res.status(400).json({
      error: 'Use a direct HTTPS MP4 or M3U8 link that you are authorized to distribute'
    })
  }

  const source = {
    id: randomUUID(),
    name: String(name || 'Server').trim().slice(0, 40) || 'Server',
    url: parsed.toString()
  }

  try {
    const data = await readVideos()
    const key = `${type}-${id}`
    data[key] = [...(data[key] || []), source]
    await saveVideos(data)
    res.status(201).json({ ok: true, source })
  } catch (error) {
    console.error('Save video source error:', error)
    res.status(500).json({ error: 'Could not save video source' })
  }
})


// Free public-domain movies from Internet Archive
app.get('/api/free-archive', async (req, res) => {
  try {
    const searchUrl = new URL('https://archive.org/advancedsearch.php')
    searchUrl.searchParams.set(
      'q',
      'mediatype:movies AND licenseurl:"https://creativecommons.org/publicdomain/zero/1.0/" AND format:mpeg4'
    )
    searchUrl.searchParams.append('fl[]', 'identifier')
    searchUrl.searchParams.append('fl[]', 'title')
    searchUrl.searchParams.append('fl[]', 'year')
    searchUrl.searchParams.set('rows', '12')
    searchUrl.searchParams.set('page', '1')
    searchUrl.searchParams.set('output', 'json')

    const searchResponse = await fetch(searchUrl, {
      signal: AbortSignal.timeout(20000)
    })
    if (!searchResponse.ok) throw new Error('Archive search unavailable')

    const searchData = await searchResponse.json()
    const docs = searchData.response?.docs || []

    const results = await Promise.all(docs.map(async item => {
      try {
        const response = await fetch(
          `https://archive.org/metadata/${encodeURIComponent(item.identifier)}`,
          { signal: AbortSignal.timeout(15000) }
        )
        if (!response.ok) return null

        const data = await response.json()
        const meta = data.metadata || {}
        const license = String(meta.licenseurl || '').toLowerCase()

        // Only include items whose metadata declares a public-domain or CC0 license.
        if (!license.includes('publicdomain') && !license.includes('/zero/')) {
          return null
        }

        const files = (data.files || []).filter(file =>
          /\.mp4$/i.test(file.name || '') &&
          !/thumb|sample|preview/i.test(file.name || '') &&
          Number(file.size || 0) > 1000000
        )

        if (!files.length) return null

        const file = files.sort(
          (a, b) => Number(b.size || 0) - Number(a.size || 0)
        )[0]

        return {
          id: item.identifier,
          title: meta.title || item.title || item.identifier,
          year: meta.year || item.year || '',
          poster: `https://archive.org/services/img/${encodeURIComponent(item.identifier)}`,
          license,
          page: `https://archive.org/details/${encodeURIComponent(item.identifier)}`,
          source: {
            name: 'Internet Archive',
            url: `https://archive.org/download/${encodeURIComponent(item.identifier)}/${encodeURIComponent(file.name)}`
          }
        }
      } catch {
        return null
      }
    }))

    res.set('Cache-Control', 'public, max-age=900')
    res.json({ movies: results.filter(Boolean) })
  } catch (error) {
    console.error('Free Archive error:', error)
    res.status(502).json({ error: 'Could not load Internet Archive movies' })
  }
})


// Curated and verified movie catalog
app.get('/api/approved-movies', async (req, res) => {
  try {
    const raw = await readFile(
      new URL('./data/approved-movies.json', import.meta.url),
      'utf8'
    )
    const movies = JSON.parse(raw)

    if (!Array.isArray(movies)) {
      return res.status(500).json({ error: 'Invalid movie catalog' })
    }

    res.set('Cache-Control', 'no-store')
    res.json({ movies })
  } catch (error) {
    console.error('Approved movies error:', error)
    res.status(500).json({ error: 'Could not load approved movies' })
  }
})


// Local torrent engine bridge.
// Accept only torrents whose distribution is authorized.
app.post('/api/torrent/add', async (req, res) => {
  const magnet = req.body?.magnet

  if (
    typeof magnet !== 'string' ||
    !/^magnet:\?xt=urn:btih:(?:[a-fA-F0-9]{40}|[A-Z2-7]{32})(?:&|$)/i.test(magnet)
  ) {
    return res.status(400).json({ error: 'Invalid magnet link' })
  }

  try {
    const response = await fetch('http://127.0.0.1:3002/api/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ magnet }),
      signal: AbortSignal.timeout(15000)
    })

    const data = await response.json().catch(() => ({}))
    res.status(response.status).json(data)
  } catch (error) {
    console.error('Torrent engine error:', error)
    res.status(502).json({ error: 'Torrent engine unavailable' })
  }
})


app.get('/api/tv/:id/seasons', async (req, res) => {
  const id = String(req.params.id)

  if (!/^\d+$/.test(id) || !TOKEN) {
    return res.status(400).json({ error: 'Invalid TV ID' })
  }

  const hasViewerCredentials = Boolean(
    req.headers.authorization || req.headers['x-profile-id']
  )
  const viewerProfile = await getVerifiedViewerProfile(req)
  if (hasViewerCredentials && !viewerProfile) {
    return res.status(403).json({ error: 'Profile locked or unauthorized' })
  }


  try {
    const response = await fetch(
      'https://api.themoviedb.org/3/tv/' + id,
      {
        headers: {
          accept: 'application/json',
          Authorization: 'Bearer ' + TOKEN
        }
      }
    )

    if (!response.ok) {
      return res.status(response.status).json({
        error: 'Could not load TV seasons'
      })
    }

    const data = await response.json()
    res.json({
      seasons: (data.seasons || [])
        .filter(item => item.season_number > 0)
        .map(item => ({
          season_number: item.season_number,
          name: item.name,
          episode_count: item.episode_count
        }))
    })
  } catch (error) {
    console.error('TV seasons error:', error)
    res.status(500).json({ error: 'TV seasons unavailable' })
  }
})


// Filler episodes: FillerLists + TMDB season mapping
const fillerCache = new Map()

app.get('/api/tv/:id/fillers', async (req, res) => {
  const id = String(req.params.id)

  if (!/^\d+$/.test(id) || !TOKEN) {
    return res.status(400).json({ supported: false, episodes: [] })
  }


  const hasViewerCredentials = Boolean(
    req.headers.authorization || req.headers['x-profile-id']
  )
  const viewerProfile = await getVerifiedViewerProfile(req)
  if (hasViewerCredentials && !viewerProfile) {
    return res.status(403).json({ error: 'Profile locked or unauthorized' })
  }

  const cached = fillerCache.get(id)
  if (cached && cached.expiresAt > Date.now()) {
    return res.json(cached.data)
  }

  try {
    const lookupResponse = await fetch(
      'https://fillerlists.com/api/v1/shows?tmdb=' + id
    )

    if (!lookupResponse.ok) {
      return res.json({ supported: false, episodes: [] })
    }

    const lookup = await lookupResponse.json()
    const show = lookup.shows?.[0]

    if (!show || !/^[a-z0-9-]+$/.test(show.show || '')) {
      return res.json({ supported: false, episodes: [] })
    }

    const [fillerResponse, tmdbResponse] = await Promise.all([
      fetch('https://fillerlists.com/data/' + show.show + '.json'),
      fetch('https://api.themoviedb.org/3/tv/' + id, {
        headers: {
          accept: 'application/json',
          Authorization: 'Bearer ' + TOKEN
        }
      })
    ])

    if (!fillerResponse.ok || !tmdbResponse.ok) {
      return res.json({ supported: false, episodes: [] })
    }

    const fillerData = await fillerResponse.json()
    const tmdbData = await tmdbResponse.json()

    const seasons = (tmdbData.seasons || [])
      .filter(item => item.season_number > 0)
      .sort((a, b) => a.season_number - b.season_number)

    const totalEpisodes = seasons.reduce(
      (sum, season) => sum + Number(season.episode_count || 0), 0
    )

    // لا نصنّف أي حلقة إذا اختلف إجمالي الحلقات بين المصدرين.
    if (
      !Number.isInteger(fillerData.episodeCount) ||
      fillerData.episodeCount !== totalEpisodes
    ) {
      return res.json({
        supported: false,
        episodes: [],
        reason: 'episode-count-mismatch'
      })
    }

    const episodes = []

    for (const episode of fillerData.episodes || []) {
      if (episode.type !== 'filler' || !Number.isInteger(episode.n)) continue

      let offset = 0

      for (const season of seasons) {
        const count = Number(season.episode_count || 0)

        if (episode.n > offset && episode.n <= offset + count) {
          episodes.push({
            season: season.season_number,
            episode: episode.n - offset
          })
          break
        }

        offset += count
      }
    }

    const result = {
      supported: true,
      episodes,
      credit: 'Filler data: FillerLists (CC BY-SA 4.0)'
    }

    fillerCache.set(id, {
      data: result,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000
    })

    res.json(result)
  } catch (error) {
    console.error('Filler data error:', error)
    res.json({ supported: false, episodes: [] })
  }
})

// 3. إنشاء رابط NexStream من الخادم
app.get('/api/nexstream/embed/:type/:id', (req, res) => {
  const { type, id } = req.params

  if (!['movie', 'tv'].includes(type) || !/^\d+$/.test(id)) {
    return res.status(400).json({ error: 'Invalid media ID or type' })
  }

  if (!NEXSTREAM_API_KEY) {
    return res.status(503).json({ error: 'NexStream key is missing' })
  }

  const url = new URL(
    'https://api.codespecters.com/embed/' + type + '/' + id
  )

  url.searchParams.set('apikey', NEXSTREAM_API_KEY)

  if (type === 'tv') {
    const season = Number(req.query.season)
    const episode = Number(req.query.episode)

    if (
      !Number.isInteger(season) || season < 1 ||
      !Number.isInteger(episode) || episode < 1
    ) {
      return res.status(400).json({ error: 'Invalid season or episode' })
    }

    url.pathname += '/' + season + '/' + episode
  }

  res.json({ url: url.toString() })
})


// Record a public page visit and keep a short-lived visitor presence.
app.post('/api/analytics/track', async (req, res) => {
  const visitorId = String(req.body?.visitorId || '')
  const page = String(req.body?.page || '/')
  const event = String(req.body?.event || 'pageview')

  if (
    !/^[a-f0-9-]{20,64}$/i.test(visitorId) ||
    !page.startsWith('/') ||
    page.length > 200 ||
    page.startsWith('/api/') ||
    page.startsWith('/admin') ||
    !['pageview', 'heartbeat'].includes(event)
  ) {
    return res.status(400).json({ error: 'Invalid analytics event' })
  }

  const now = Date.now()
  activeVisitors.set(visitorId, now)

  for (const [id, lastSeen] of activeVisitors) {
    if (now - lastSeen > 90_000) activeVisitors.delete(id)
  }

  const lastVisit = visitorSessions.get(visitorId) || 0
  const isNewVisit = !lastVisit || now - lastVisit > 30 * 60 * 1000
  visitorSessions.set(visitorId, now)

  // Heartbeats update presence only; they do not count as page views.
  if (event === 'heartbeat') {
    return res.json({ ok: true })
  }

  try {
    const data = await readAnalytics()
    const day = analyticsDateKey()

    if (!data.days[day]) data.days[day] = { visits: 0, pageViews: 0 }

    data.days[day].pageViews += 1
    data.totalPageViews += 1

    if (isNewVisit) {
      data.days[day].visits += 1
      data.totalVisits += 1
    }

    const cutoff = Date.now() - 400 * 24 * 60 * 60 * 1000
    for (const key of Object.keys(data.days)) {
      const date = new Date(key + 'T12:00:00')
      if (!Number.isNaN(date.getTime()) && date.getTime() < cutoff) {
        delete data.days[key]
      }
    }

    await saveAnalytics(data)
    res.set('Cache-Control', 'no-store')
    res.json({ ok: true })
  } catch (error) {
    console.error('Analytics tracking error:', error)
    res.status(500).json({ error: 'Could not record visit' })
  }
})

app.get('/api/admin/analytics', async (req, res) => {
  if (!validAdmin(req)) {
    return res.status(401).json({ error: 'Admin authentication failed' })
  }

  try {
    const data = await readAnalytics()
    const today = analyticsDateKey()
    const month = today.slice(0, 7)

    const last7Days = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const key = analyticsDateKey(date)
      const entry = data.days[key] || { visits: 0, pageViews: 0 }

      last7Days.push({
        date: key,
        visits: Number(entry.visits) || 0,
        pageViews: Number(entry.pageViews) || 0
      })
    }

    const todayData = data.days[today] || {}
    const monthlyVisits = Object.entries(data.days)
      .filter(([key]) => key.startsWith(month))
      .reduce((sum, [, value]) => sum + (Number(value.visits) || 0), 0)

    const monthlyPageViews = Object.entries(data.days)
      .filter(([key]) => key.startsWith(month))
      .reduce((sum, [, value]) => sum + (Number(value.pageViews) || 0), 0)

    const now = Date.now()
    for (const [id, lastSeen] of activeVisitors) {
      if (now - lastSeen > 90_000) activeVisitors.delete(id)
    }

    res.set('Cache-Control', 'no-store')
    res.json({
      activeNow: activeVisitors.size,
      todayVisits: Number(todayData.visits) || 0,
      todayPageViews: Number(todayData.pageViews) || 0,
      monthlyVisits,
      monthlyPageViews,
      totalVisits: data.totalVisits,
      totalPageViews: data.totalPageViews,
      last7Days
    })
  } catch (error) {
    console.error('Admin analytics error:', error)
    res.status(500).json({ error: 'Could not load analytics' })
  }
})


// Manga catalog powered by AniList (metadata only; no chapter images)
app.get('/api/manga', async (req, res) => {
  try {
    const page = Math.min(1000, Math.max(1, Number.parseInt(req.query.page, 10) || 1))
    const search = String(req.query.search || '').trim().slice(0, 100)
    const genre = String(req.query.genre || '').trim().slice(0, 40)

    const query = `
      query ($page: Int, $search: String, $genres: [String]) {
        Page(page: $page, perPage: 24) {
          pageInfo {
            currentPage
            hasNextPage
            total
          }
          media(
            type: MANGA
            search: $search
            genre_in: $genres
            sort: POPULARITY_DESC
          ) {
            id
            title {
              romaji
              english
              native
            }
            coverImage {
              large
              extraLarge
            }
            description(asHtml: false)
            genres
            averageScore
            popularity
            status
            format
            chapters
            volumes
            startDate {
              year
            }
          }
        }
      }
    `

    const variables = {
      page,
      search: search || null,
      genres: genre ? [genre] : null
    }

    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ query, variables })
    })

    const payload = await response.json()

    if (!response.ok || payload.errors) {
      console.error('AniList API error:', payload.errors || response.status)
      return res.status(502).json({ error: 'Manga catalog is temporarily unavailable' })
    }

    const result = payload.data?.Page
    res.set('Cache-Control', 'public, max-age=300')
    res.json({
      page: result?.pageInfo?.currentPage || page,
      hasNextPage: Boolean(result?.pageInfo?.hasNextPage),
      total: result?.pageInfo?.total || 0,
      items: (result?.media || []).map(item => ({
        id: item.id,
        title: item.title?.english || item.title?.romaji || item.title?.native || 'Unknown',
        nativeTitle: item.title?.native || '',
        romajiTitle: item.title?.romaji || '',
        cover: item.coverImage?.extraLarge || item.coverImage?.large || '',
        description: item.description || '',
        genres: item.genres || [],
        score: item.averageScore || 0,
        popularity: item.popularity || 0,
        status: item.status || '',
        format: item.format || '',
        chapters: item.chapters || null,
        volumes: item.volumes || null,
        year: item.startDate?.year || null
      }))
    })
  } catch (error) {
    console.error('Manga catalog error:', error)
    res.status(500).json({ error: 'Could not load manga catalog' })
  }
})


// MangaDex chapter feed
app.get('/api/manga/:id/chapters', async (req, res) => {
  try {
    const mangaId = String(req.params.id || '').trim()
    if (!/^[0-9a-f-]{36}$/i.test(mangaId)) {
      return res.status(400).json({ error: 'Invalid manga ID' })
    }

    const allowedLanguages = ['en', 'ar', 'fr']
    const language = allowedLanguages.includes(String(req.query.lang))
      ? String(req.query.lang)
      : 'en'

    const params = new URLSearchParams()
    params.set('limit', '100')
    params.set('offset', String(Math.max(0, Number.parseInt(req.query.offset, 10) || 0)))
    params.append('translatedLanguage[]', language)
    params.append('order[volume]', 'asc')
    params.append('order[chapter]', 'asc')
    params.append('includes[]', 'scanlation_group')

    const response = await fetch(
      `https://api.mangadex.org/manga/${mangaId}/feed?${params}`,
      {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'movies7u/1.0 (manga reader)'
        }
      }
    )

    if (!response.ok) {
      return res.status(response.status).json({ error: 'MangaDex chapters unavailable' })
    }

    const payload = await response.json()
    res.set('Cache-Control', 'public, max-age=120')
    res.json({
      total: payload.total || 0,
      chapters: (payload.data || []).map(chapter => ({
        id: chapter.id,
        chapter: chapter.attributes?.chapter || '',
        title: chapter.attributes?.title || '',
        volume: chapter.attributes?.volume || '',
        language: chapter.attributes?.translatedLanguage || '',
        externalUrl: chapter.attributes?.externalUrl || null,
        groups: (chapter.relationships || [])
          .filter(rel => rel.type === 'scanlation_group')
          .map(rel => rel.attributes?.name || rel.id)
      }))
    })
  } catch (error) {
    console.error('MangaDex chapters error:', error)
    res.status(500).json({ error: 'Could not load manga chapters' })
  }
})


// Search MangaDex by manga title
app.get('/api/mangadex/search', async (req, res) => {
  try {
    const title = String(req.query.title || '').trim().slice(0, 100)
    if (title.length === 0) return res.status(400).json({ error: 'Title is required' })

    const params = new URLSearchParams({
      title,
      limit: '100',
      'order[relevance]': 'desc'
    })
    params.append('contentRating[]', 'safe')
    params.append('contentRating[]', 'suggestive')
    params.append('includes[]', 'cover_art')

    const response = await fetch(
      'https://api.mangadex.org/manga?' + params.toString(),
      { headers: { Accept: 'application/json', 'User-Agent': 'movies7u/1.0' } }
    )

    if (response.ok === false) {
      return res.status(502).json({ error: 'MangaDex search unavailable' })
    }

    const payload = await response.json()
    const normalize = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
    const requested = normalize(title)

    const items = (payload.data || []).map(item => {
      const attributes = item.attributes || {}
      const names = [
        ...Object.values(attributes.title || {}),
        ...(attributes.altTitles || []).flatMap(entry => Object.values(entry || {}))
      ].filter(Boolean)

      const exact = names.some(name => normalize(name) === requested)
      const partial = names.some(name => {
        const candidate = normalize(name)
        return candidate.length > 0 && (candidate.includes(requested) || requested.includes(candidate))
      })

      return {
        id: item.id,
        title: attributes.title || {},
        description: attributes.description || {},
        status: attributes.status || '',
        year: attributes.year || null,
        matchScore: exact ? 3 : partial ? 2 : 0,
        cover: (item.relationships || []).find(r => r.type === 'cover_art')?.attributes?.fileName || ''
      }
    })

    items.sort((a, b) => b.matchScore - a.matchScore)
    res.set('Cache-Control', 'public, max-age=300')
    res.json({ items })
  } catch (error) {
    console.error('MangaDex search error:', error)
    res.status(500).json({ error: 'Could not search MangaDex' })
  }
})

// Get chapter page manifest from MangaDex@Home
app.get('/api/mangadex/chapter/:id/pages', async (req, res) => {
  try {
    const chapterId = String(req.params.id || '').trim()
    if (!/^[0-9a-f-]{36}$/i.test(chapterId)) {
      return res.status(400).json({ error: 'Invalid chapter ID' })
    }

    const response = await fetch(
      `https://api.mangadex.org/at-home/server/${chapterId}`,
      { headers: { Accept: 'application/json', 'User-Agent': 'movies7u/1.0' } }
    )

    if (!response.ok) {
      return res.status(502).json({ error: 'Chapter pages unavailable' })
    }

    const payload = await response.json()
    if (!payload.baseUrl || !payload.chapter?.hash) {
      return res.status(502).json({ error: 'Invalid chapter manifest' })
    }

    res.set('Cache-Control', 'public, max-age=60')
    res.json({
      pages: (payload.chapter.data || []).map(file =>
        `${payload.baseUrl}/data/${payload.chapter.hash}/${file}`
      ),
      dataSaverPages: (payload.chapter.dataSaver || []).map(file =>
        `${payload.baseUrl}/data-saver/${payload.chapter.hash}/${file}`
      )
    })
  } catch (error) {
    console.error('MangaDex pages error:', error)
    res.status(500).json({ error: 'Could not load chapter pages' })
  }
})


// Expanded sitemap data, cached for 24 hours
let sitemapItemsCache = null
let sitemapItemsExpiresAt = 0

app.get('/api/sitemap-items', async (_req, res) => {
  try {
    if (!TOKEN) {
      return res.status(503).json({ error: 'TMDB token is not configured' })
    }

    if (sitemapItemsCache && Date.now() < sitemapItemsExpiresAt) {
      res.set('Cache-Control', 'public, max-age=900')
      return res.json(sitemapItemsCache)
    }

    const hiddenIds = await readHiddenContent()
    const hidden = new Set(hiddenIds.map(id => String(id)))
    const urls = new Set()

    async function fetchSitemapPages(type) {
      const results = []

      for (let page = 1; page <= 10; page++) {
        const url = new URL(
          `https://api.themoviedb.org/3/${type}/popular`
        )
        url.searchParams.set('language', 'en-US')
        url.searchParams.set('include_adult', 'false')
        url.searchParams.set('page', String(page))

        const response = await fetch(url, {
          headers: {
            accept: 'application/json',
            Authorization: `Bearer ${TOKEN}`
          },
          signal: AbortSignal.timeout(15000)
        })

        if (!response.ok) {
          throw new Error(`TMDB ${type} page ${page}: ${response.status}`)
        }

        const data = await response.json()
        results.push(...(data.results || []))
      }

      return results
    }

    const [movies, shows] = await Promise.all([
      fetchSitemapPages('movie'),
      fetchSitemapPages('tv')
    ])

    for (const [type, items] of [['movie', movies], ['tv', shows]]) {
      for (const item of items) {
        const id = String(item.id || '')
        if (!/^\d+$/.test(id)) continue
        if (hidden.has(`${type}-${id}`) || hidden.has(id)) continue

        urls.add(`https://movies7u.live/${type}/${id}`)
      }
    }

    sitemapItemsCache = {
      urls: [...urls],
      count: urls.size,
      generatedAt: new Date().toISOString()
    }
    sitemapItemsExpiresAt = Date.now() + 24 * 60 * 60 * 1000

    res.set('Cache-Control', 'public, max-age=900')
    return res.json(sitemapItemsCache)
  } catch (error) {
    console.error('[MOVIES7U SITEMAP DATA]', error.message)
    return res.status(503).json({ error: 'Sitemap data temporarily unavailable' })
  }
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`MOVIES7U API server running on http://localhost:${PORT}`)
})
