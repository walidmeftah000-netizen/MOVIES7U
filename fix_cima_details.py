from pathlib import Path
import shutil

p = Path("server.js")
s = p.read_text()

discover = s.find("app.get('/api/discover")
details = s.find("app.get('/api/details/:type/:id')")

start_marker = "        const fetchExtra = async path => {"
end_marker = "        const date = isMovie ? item.release_date : item.first_air_date"

if discover == -1 or details == -1 or details < discover:
    raise SystemExit("توقف: لم أتعرف على مسارات API بالشكل المتوقع.")

start = s.find(start_marker, discover, details)
end = s.find(end_marker, start, details)

if start == -1 or end == -1:
    raise SystemExit("توقف: لم يتم العثور على حدود الكود القديم بدقة. لم يتغير الملف.")

old_block = s[start:end]

if "const recommendations" not in old_block or "const directors" not in old_block:
    raise SystemExit("توقف: الكود القديم لا يطابق المتوقع. لم يتغير الملف.")

details_insert_marker = "    const genreMap = isMovie ? movieGenres : tvGenres\n"
insert_at = s.find(details_insert_marker, details)

if insert_at == -1:
    raise SystemExit("توقف: لم أجد موضع إدخال البيانات في مسار التفاصيل.")

insert_at += len(details_insert_marker)

new_block = """

    const fetchExtra = async path => {
      try {
        const extraUrl = new URL(`https://api.themoviedb.org/3/${type}/${id}/${path}`)
        extraUrl.searchParams.set('language', 'ar')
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

    const [credits, similarData] = await Promise.all([
      fetchExtra('credits'),
      fetchExtra('similar')
    ])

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

    const recommendations = (similarData.results || [])
      .filter(media => media.id && media.poster_path && media.id !== item.id)
      .slice(0, 12)
      .map(media => {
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
          poster: `https://image.tmdb.org/t/p/w500${media.poster_path}`,
          desc: media.overview || ''
        }
      })
"""

backup = p.with_name("server.js.before_details_fix.bak")
shutil.copy2(p, backup)

s = s[:start] + s[end:]
details = s.find("app.get('/api/details/:type/:id')")
insert_at = s.find(details_insert_marker, details) + len(details_insert_marker)
s = s[:insert_at] + new_block + s[insert_at:]

p.write_text(s)
print("تم نقل بيانات الممثلين والمخرجين والاقتراحات إلى مسار التفاصيل.")
print(f"النسخة الاحتياطية: {backup}")
