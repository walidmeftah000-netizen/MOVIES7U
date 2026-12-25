import { useEffect, useMemo, useRef, useState } from 'react'
import { ScreenOrientation } from '@capacitor/screen-orientation'
import { Capacitor, registerPlugin } from '@capacitor/core'

const Immersive = registerPlugin('Immersive')
import { supabase } from './supabase'
import './auto-import.css'

const genres = [
  ['الكل', 'All', ''],
  ['أكشن', 'Action', '28'],
  ['مغامرة', 'Adventure', '12'],
  ['أنيميشن', 'Animation', '16'],
  ['كوميديا', 'Comedy', '35'],
  ['جريمة', 'Crime', '80'],
  ['وثائقي', 'Documentary', '99'],
  ['دراما', 'Drama', '18'],
  ['عائلي', 'Family', '10751'],
  ['فانتازيا', 'Fantasy', '14'],
  ['رعب', 'Horror', '27'],
  ['غموض', 'Mystery', '9648'],
  ['رومانسي', 'Romance', '10749'],
  ['خيال علمي', 'Science Fiction', '878'],
  ['تشويق', 'Thriller', '53'],
  ['حربي', 'War', '10752'],
  ['ويسترن', 'Western', '37'],
  ['تاريخي', 'History', '36'],
  ['موسيقى', 'Music', '10402']
]

const tvGenres = [
  ['الكل', 'All', ''],
  ['أكشن ومغامرة', 'Action & Adventure', '10759'],
  ['أنيميشن', 'Animation', '16'],
  ['كوميديا', 'Comedy', '35'],
  ['جريمة', 'Crime', '80'],
  ['وثائقي', 'Documentary', '99'],
  ['دراما', 'Drama', '18'],
  ['عائلي', 'Family', '10751'],
  ['أطفال', 'Kids', '10762'],
  ['غموض', 'Mystery', '9648'],
  ['أخبار', 'News', '10763'],
  ['واقع', 'Reality', '10764'],
  ['خيال علمي وفانتازيا', 'Sci-Fi & Fantasy', '10765'],
  ['دراما تلفزيونية', 'Soap', '10766'],
  ['حواري', 'Talk', '10767'],
  ['حرب وسياسة', 'War & Politics', '10768'],
  ['ويسترن', 'Western', '37']
]

const animeGenres = [
  ['كل الأنمي', 'All Anime', ''],
  ['أكشن ومغامرة', 'Action & Adventure', '10759'],
  ['كوميديا', 'Comedy', '35'],
  ['دراما', 'Drama', '18'],
  ['غموض', 'Mystery', '9648'],
  ['خيال علمي وفانتازيا', 'Sci-Fi & Fantasy', '10765'],
  ['أطفال', 'Kids', '10762']
]

const countries = [
  ['الكل', 'All', ''],
  ['الولايات المتحدة', 'United States', 'US'],
  ['كوريا الجنوبية', 'South Korea', 'KR'],
  ['اليابان', 'Japan', 'JP'],
  ['الهند', 'India', 'IN'],
  ['فرنسا', 'France', 'FR'],
  ['المملكة المتحدة', 'United Kingdom', 'GB'],
  ['الصين', 'China', 'CN'],
  ['تركيا', 'Turkey', 'TR'],
  ['إسبانيا', 'Spain', 'ES'],
  ['ألمانيا', 'Germany', 'DE'],
  ['مصر', 'Egypt', 'EG'],
  ['السعودية', 'Saudi Arabia', 'SA'],
  ['الجزائر', 'Algeria', 'DZ']
]

const translations = {
  ar: {
    home: 'الرئيسية',
    movies: 'الأفلام',
    series: 'المسلسلات',
    categories: 'التصنيفات',
    account: 'حسابي',
    eyebrow: 'اكتشف عالم الترفيه',
    heroTitle: 'قصتك القادمة',
    heroTitle2: 'تبدأ هنا.',
    heroDesc: 'اكتشف مجموعة واسعة من الأفلام والمسلسلات من جميع أنحاء العالم.',
    explore: 'استكشف المكتبة',
    picks: 'مكتبتنا',
    library: 'اكتشف المكتبة',
    works: 'عمل',
    smart: 'مكتبة MOVIES7U الذكية',
    smartDesc: 'اكتشف الأفلام والمسلسلات من TMDB',
    search: 'ابحث عن فيلم أو مسلسل...',
    all: 'الكل',
    movie: 'فيلم',
    tv: 'مسلسل',
    year: 'السنة',
    country: 'البلد',
    genre: 'التصنيف',
    load: 'تحميل المزيد',
    loading: 'جارٍ التحميل...',
    details: 'عرض التفاصيل',
    noResults: 'لا توجد نتائج. جرّب تغيير الفلاتر.',
    byMood: 'حسب مزاجك',
    browseGenres: 'تصفح التصنيفات',
    discover: 'اكتشف الأعمال',
    footer: 'مساحتك لاكتشاف عالم السينما.',
    detailsTitle: 'تفاصيل العمل',
    noDesc: 'لا يتوفر وصف لهذا العمل حاليًا.',
    rating: 'التقييم',
    language: 'EN',
    error: 'حدث خطأ',
    ready: 'تم تحميل',
    page: 'صفحة',
    allLoaded: 'وصلت إلى نهاية النتائج المتاحة لهذا البحث.',
    credit: 'هذه بطاقة تعريفية فقط. المشاهدة تتطلب محتوى مرخصًا.',
    watchTitle: 'منصات المشاهدة',
    watchLoading: 'جارٍ البحث عن منصات المشاهدة...',
    subscription: 'اشتراك', free: 'مجاني', ads: 'مجاني مع إعلانات',
    rent: 'إيجار', buy: 'شراء', watchNow: 'افتح خيارات المشاهدة',
    unavailable: 'لا توجد منصات مشاهدة مسجلة لهذا العمل في الدولة المختارة.',
    watchError: 'تعذر جلب منصات المشاهدة.'
  },
  en: {
    home: 'Home',
    movies: 'Movies',
    series: 'TV Shows',
    categories: 'Genres',
    account: 'My Account',
    eyebrow: 'DISCOVER ENTERTAINMENT',
    heroTitle: 'Your next story',
    heroTitle2: 'starts here.',
    heroDesc: 'Explore a wide collection of movies and TV shows from around the world.',
    explore: 'Explore Library',
    picks: 'OUR LIBRARY',
    library: 'Discover the Library',
    works: 'titles',
    smart: 'MOVIES7U Smart Library',
    smartDesc: 'Discover movies and TV shows powered by TMDB',
    search: 'Search movies or TV shows...',
    all: 'All',
    movie: 'Movie',
    tv: 'TV Show',
    year: 'Year',
    country: 'Country',
    genre: 'Genre',
    load: 'Load More',
    loading: 'Loading...',
    details: 'View Details',
    noResults: 'No results. Try changing your filters.',
    byMood: 'BY YOUR MOOD',
    browseGenres: 'Browse Genres',
    discover: 'Discover titles',
    footer: 'Your space to discover cinema.',
    detailsTitle: 'Title Details',
    noDesc: 'No description available.',
    rating: 'Rating',
    language: 'AR',
    error: 'Error',
    ready: 'Loaded',
    page: 'Page',
    allLoaded: 'You have reached the end of the available results.',
    credit: 'Catalog information only. Viewing requires licensed content.',
    watchTitle: 'Streaming Platforms',
    watchLoading: 'Searching for streaming platforms...',
    subscription: 'Subscription', free: 'Free', ads: 'Free with Ads',
    rent: 'Rent', buy: 'Buy', watchNow: 'Open Watch Options',
    unavailable: 'No streaming providers are listed for this title in this country.',
    watchError: 'Could not load streaming providers.'
  }
}

const starterMovies = [
  {
    id: 'movie-414906',
    tmdbId: 414906,
    title: 'The Batman',
    year: 2022,
    kind: 'فيلم',
    genre: 'أكشن',
    rating: '7.8',
    poster: 'https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg',
    desc: 'مدينة غارقة في الظلام، ومحقق مقنّع يطارد الحقيقة.'
  },
  {
    id: 'starter-2',
    title: 'Wednesday',
    year: 2022,
    kind: 'مسلسل',
    genre: 'غموض',
    rating: '8.2',
    poster: 'https://image.tmdb.org/t/p/w500/9PFonBhy4cQy7Jz20NpMygczOkv.jpg',
    desc: 'أسرار غريبة تنتظر في أكاديمية مليئة بالمفاجآت.'
  },
  {
    id: 'movie-157336',
    tmdbId: 157336,
    title: 'Interstellar',
    year: 2014,
    kind: 'فيلم',
    genre: 'خيال علمي',
    rating: '8.7',
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6M.jpg',
    desc: 'مغامرة بين النجوم بحثاً عن مستقبل البشرية.'
  }
]

function readSaved() {
  try {
    const data = JSON.parse(localStorage.getItem('movies7u-tmdb-movies') || '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

const watchCountries = [
  ['DZ', '🇩🇿 الجزائر'], ['SA', '🇸🇦 السعودية'],
  ['AE', '🇦🇪 الإمارات'], ['EG', '🇪🇬 مصر'],
  ['MA', '🇲🇦 المغرب'], ['TN', '🇹🇳 تونس'],
  ['QA', '🇶🇦 قطر'], ['KW', '🇰🇼 الكويت'],
  ['BH', '🇧🇭 البحرين'], ['OM', '🇴🇲 عُمان'],
  ['US', '🇺🇸 United States'], ['GB', '🇬🇧 United Kingdom'],
  ['CA', '🇨🇦 Canada'], ['AU', '🇦🇺 Australia'],
  ['FR', '🇫🇷 France'], ['DE', '🇩🇪 Germany'],
  ['ES', '🇪🇸 Spain'], ['IT', '🇮🇹 Italy'],
  ['NL', '🇳🇱 Netherlands'], ['BE', '🇧🇪 Belgium'],
  ['CH', '🇨🇭 Switzerland'], ['AT', '🇦🇹 Austria'],
  ['SE', '🇸🇪 Sweden'], ['NO', '🇳🇴 Norway'],
  ['DK', '🇩🇰 Denmark'], ['FI', '🇫🇮 Finland'],
  ['IE', '🇮🇪 Ireland'], ['PT', '🇵🇹 Portugal'],
  ['TR', '🇹🇷 Türkiye'], ['IN', '🇮🇳 India'],
  ['JP', '🇯🇵 Japan'], ['KR', '🇰🇷 South Korea'],
  ['CN', '🇨🇳 China'], ['BR', '🇧🇷 Brazil'],
  ['MX', '🇲🇽 Mexico'], ['AR', '🇦🇷 Argentina'],
  ['ZA', '🇿🇦 South Africa'], ['NZ', '🇳🇿 New Zealand'],
  ['ID', '🇮🇩 Indonesia'], ['MY', '🇲🇾 Malaysia'],
  ['SG', '🇸🇬 Singapore'], ['TH', '🇹🇭 Thailand'],
  ['PH', '🇵🇭 Philippines'], ['PK', '🇵🇰 Pakistan']
]


function Movies7uNativePlayer({ lang }) {
  const videoRef = useRef(null)
  const hlsRef = useRef(null)
  const [url, setUrl] = useState('')
  const [input, setInput] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const video = videoRef.current
    if (!video || !url) return

    let hls = null
    let cancelled = false
    setError('')

    const setupPlayer = async () => {
      if (/\.m3u8(?:$|[?#])/i.test(url)) {
        const { default: Hls } = await import('hls.js')
        if (cancelled) return

        if (Hls.isSupported()) {
          hls = new Hls()
          hlsRef.current = hls
          hls.loadSource(url)
          hls.attachMedia(video)

          hls.on(Hls.Events.ERROR, (_, data) => {
            if (data.fatal && !cancelled) {
              setError('تعذر تشغيل الفيديو. تحقق من الرابط أو CORS.')
            }
          })
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = url
        } else {
          setError('المتصفح لا يدعم HLS.')
        }
      } else {
        video.src = url
      }
    }

    setupPlayer().catch(() => {
      if (!cancelled) {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = url
        } else {
          setError('تعذر تحميل مشغل HLS.')
        }
      }
    })

    return () => {
      cancelled = true
      if (hls) hls.destroy()
      hlsRef.current = null
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [url])

  function play() {
    try {
      const parsed = new URL(input.trim())
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error()
      }
      setUrl(parsed.href)
      setError('')
    } catch {
      setError('أدخل رابط MP4 أو M3U8 صحيحاً.')
    }
  }

  function addSubtitle(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      let text = String(reader.result || '').replace(/^\uFEFF/, '')

      if (/\.srt$/i.test(file.name)) {
        text = 'WEBVTT\n\n' + text
          .replace(/\r/g, '')
          .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2')
          .replace(/^\d+\s*$/gm, '')
      }

      if (!text.trimStart().startsWith('WEBVTT')) {
        setError('ملف الترجمة غير صالح.')
        return
      }

      const blob = new Blob([text], { type: 'text/vtt' })
      const next = URL.createObjectURL(blob)

      setSubtitle(old => {
        if (old) URL.revokeObjectURL(old)
        return next
      })
      setError('')
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  useEffect(() => {
    return () => {
      if (subtitle) URL.revokeObjectURL(subtitle)
    }
  }, [subtitle])

  return (
    <div className="movies7u-native-player">
      <div className="native-video-screen">
        <video ref={videoRef} controls playsInline preload="metadata">
          {subtitle && (
            <track
              key={subtitle}
              kind="subtitles"
              src={subtitle}
              srcLang="ar"
              label="Subtitles"
              default
            />
          )}
        </video>
        {!url && (
          <div className="native-video-placeholder">
            <strong>MOVIES7U PLAYER</strong>
            <span>{lang === 'ar' ? 'أدخل رابط الفيديو للبدء' : 'Enter video URL to start'}</span>
          </div>
        )}
      </div>

      <div className="native-player-panel">
        <div className="native-url-row">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && play()}
            placeholder="MP4 / M3U8 URL"
            dir="ltr"
          />
          <button onClick={play}>
            {lang === 'ar' ? 'تشغيل' : 'PLAY'}
          </button>
        </div>

        <label className="native-subtitle-button">
          CC — {lang === 'ar' ? 'إضافة ترجمة' : 'Upload subtitles'}
          <input
            type="file"
            accept=".srt,.vtt"
            hidden
            onChange={addSubtitle}
          />
        </label>

        {error && <div className="native-player-error">{error}</div>}
      </div>
    </div>
  )
}

function App() {
  const playerFrameFullscreenRef = useRef(null)

  const openPlayerFullscreen = () => {
    const el = playerFrameFullscreenRef.current
    if (!el) return

    const request = el.requestFullscreen || el.webkitRequestFullscreen
    if (request) request.call(el)
  }

  const [lang, setLang] = useState(localStorage.getItem('movies7u-language') || 'en')
  const [theme, setTheme] = useState(() => localStorage.getItem('movies7u-theme') || 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])


  useEffect(() => {
    const direction = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
    document.documentElement.dir = direction
    document.body.dir = direction
  }, [lang])

  const [loveRoomSeconds, setLoveRoomSeconds] = useState(() => {
    const key = 'movies7u-love-room-deadline'
    let deadline = Number(localStorage.getItem(key))
    if (!deadline || !Number.isFinite(deadline)) {
      deadline = Date.now() + 30 * 24 * 60 * 60 * 1000
      localStorage.setItem(key, String(deadline))
    }
    return Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
  })

  useEffect(() => {
    const update = () => {
      const deadline = Number(localStorage.getItem('movies7u-love-room-deadline'))
      setLoveRoomSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    }
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])

  const [languageMenuOpen, setLanguageMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [type, setType] = useState('movie')
  const [activeNav, setActiveNav] = useState('home')
  const [query, setQuery] = useState('')
  const [searchConfirmed, setSearchConfirmed] = useState(false)
  const [year, setYear] = useState('')
  const [country, setCountry] = useState('')
  const [genre, setGenre] = useState('')
  const [selected, setSelected] = useState(null)
  const [watchlist, setWatchlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('movies7u-watchlist') || '[]')
    } catch {
      return []
    }
  })
  const [continueWatching, setContinueWatching] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('movies7u-continue-watching') || '[]')
    } catch {
      return []
    }
  })

  const [routePath, setRoutePath] = useState(window.location.pathname)
  const [items, setItems] = useState(readSaved)
  const [heroIndex, setHeroIndex] = useState(0)
  const [homepageSections, setHomepageSections] = useState(null)
  const [activeHomepageSection, setActiveHomepageSection] = useState('popular')

  const [mangaItems, setMangaItems] = useState([])
  const [mangaPage, setMangaPage] = useState(1)
  const [mangaSearchInput, setMangaSearchInput] = useState('')
  const [mangaSearch, setMangaSearch] = useState('')
  const [mangaHasNext, setMangaHasNext] = useState(false)
  const [mangaLoading, setMangaLoading] = useState(false)
  const [mangaError, setMangaError] = useState('')
  const [mainMangaResults, setMainMangaResults] = useState([])
  const [mainMangaLoading, setMainMangaLoading] = useState(false)
  const [mainMangaError, setMainMangaError] = useState('')
  const [selectedManga, setSelectedManga] = useState(null)
  const [mangaDexId, setMangaDexId] = useState('')
  const [mangaChapters, setMangaChapters] = useState([])
  const [mangaChapterLoading, setMangaChapterLoading] = useState(false)
  const [mangaChapterError, setMangaChapterError] = useState('')
  const [mangaLanguage, setMangaLanguage] = useState('en')
  const [selectedMangaChapter, setSelectedMangaChapter] = useState(null)
  const [mangaReaderPages, setMangaReaderPages] = useState([])
  const [mangaReaderLoading, setMangaReaderLoading] = useState(false)
  const [mangaReaderError, setMangaReaderError] = useState('')


  const heroItems = useMemo(() => {
    const source = [
      ...(homepageSections?.featured || []),
      ...(homepageSections?.popular || []),
      ...(homepageSections?.topRated || []),
      ...(homepageSections?.latest || []),
      ...items,
      ...starterMovies
    ]

    const seen = new Set()

    return source.filter(item => {
      const image = item.backdrop || item.poster
      if (!image || seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  }, [items, homepageSections])

  const currentHeroItem = heroItems[heroIndex] || starterMovies[0]

  useEffect(() => {
    setHeroIndex(0)

    if (heroItems.length < 2) return

    const timer = setInterval(() => {
      setHeroIndex(index => (index + 1) % heroItems.length)
    }, 7000)

    return () => clearInterval(timer)
  }, [heroItems.length])

  const [homepageLoading, setHomepageLoading] = useState(false)
  const [homepageError, setHomepageError] = useState('')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [watchRegion, setWatchRegion] = useState(localStorage.getItem('movies7u-watch-region') || '')
  const [watchData, setWatchData] = useState(null)
  const [watchLoading, setWatchLoading] = useState(false)
  const [watchError, setWatchError] = useState('')
  const [bingeUrl, setBingeUrl] = useState('')
  const [selectedPlayer, setSelectedPlayer] = useState('binge')
  const [showServerPicker, setShowServerPicker] = useState(false)
  const [showInlinePlayer, setShowInlinePlayer] = useState(false)
  const [seasons, setSeasons] = useState([])
  const [seasonsForId, setSeasonsForId] = useState('')
  const [selectedSeason, setSelectedSeason] = useState(1)
  const [selectedEpisode, setSelectedEpisode] = useState(1)
  const [fillerEpisodes, setFillerEpisodes] = useState([])

  const [viewerSession, setViewerSession] = useState(null)
  const [viewerProfiles, setViewerProfiles] = useState([])
  const [activeProfile, setActiveProfile] = useState(null)
  const [profileTransition, setProfileTransition] = useState(null)
  const [profileStorageId, setProfileStorageId] = useState('')
  const [accountMode, setAccountMode] = useState('login')
  const [accountEmail, setAccountEmail] = useState('')
  const [accountPassword, setAccountPassword] = useState('')
  const [accountBusy, setAccountBusy] = useState(false)
  const [accountMessage, setAccountMessage] = useState('')
  const [profileUnlock, setProfileUnlock] = useState(null)
  const [pendingPinProfile, setPendingPinProfile] = useState(null)
  const [profilePinMode, setProfilePinMode] = useState('verify')
  const [profilePin, setProfilePin] = useState('')
  const [profilePinConfirm, setProfilePinConfirm] = useState('')
  const [profilePinBusy, setProfilePinBusy] = useState(false)
  const [profilePinMessage, setProfilePinMessage] = useState('')
  const [creatingProfileNumber, setCreatingProfileNumber] = useState(null)
  const [newProfileName, setNewProfileName] = useState('')
  const [newProfileAvatar, setNewProfileAvatar] = useState('👤')
  const [newProfileUsePin, setNewProfileUsePin] = useState(false)
  const [profilePinSettingsOpen, setProfilePinSettingsOpen] = useState(false)
  const [profilePinSettingsMode, setProfilePinSettingsMode] = useState('change')
  const [profileEditOpen, setProfileEditOpen] = useState(false)
  const [profileEditName, setProfileEditName] = useState('')
  const [profileEditAvatar, setProfileEditAvatar] = useState('👤')
  const [profileEditBusy, setProfileEditBusy] = useState(false)
  const [profileEditMessage, setProfileEditMessage] = useState('')
  const [profilePinHasPin, setProfilePinHasPin] = useState(false)
  const [settingsCurrentPin, setSettingsCurrentPin] = useState('')
  const [settingsNewPin, setSettingsNewPin] = useState('')
  const [settingsConfirmPin, setSettingsConfirmPin] = useState('')
  const [createProfileBusy, setCreateProfileBusy] = useState(false)
  const [createProfileMessage, setCreateProfileMessage] = useState('')

  const [accountOpen, setAccountOpen] = useState(false)
  const [adminAuthenticated, setAdminAuthenticated] = useState(false)
  const [adminPasswordInput, setAdminPasswordInput] = useState('')
  const [adminLoginBusy, setAdminLoginBusy] = useState(false)
  const [adminMessage, setAdminMessage] = useState('')
  const [adminHiddenIds, setAdminHiddenIds] = useState([])
  const [adminContentType, setAdminContentType] = useState('movie')
  const [adminContentSearch, setAdminContentSearch] = useState('')
  const [adminContentBusy, setAdminContentBusy] = useState(false)
  const [adminContentMessage, setAdminContentMessage] = useState('')
  const [adminContentResults, setAdminContentResults] = useState([])
  const [adminContentSearched, setAdminContentSearched] = useState(false)

  const [adminAnalytics, setAdminAnalytics] = useState(null)
  const [adminAnalyticsError, setAdminAnalyticsError] = useState('')
  const [stremioAdminAddons, setStremioAdminAddons] = useState([])
  const [stremioAdminUrl, setStremioAdminUrl] = useState('')
  const [stremioAdminBusy, setStremioAdminBusy] = useState(false)
  const [stremioAdminMessage, setStremioAdminMessage] = useState('')
  const analyticsLastPathRef = useRef('')

  useEffect(() => {
    let mounted = true

    const loadViewerProfiles = async (userId) => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, user_id, profile_number, name, avatar, is_kids')
        .eq('user_id', userId)
        .order('profile_number')

      if (!mounted) return

      if (error) {
        setAccountMessage(lang === 'ar' ? 'تعذر تحميل الملفات الشخصية.' : 'Could not load profiles.')
        return
      }

      setViewerProfiles(data || [])
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return
      if (error) {
        setAccountMessage(lang === 'ar' ? 'تعذر التحقق من جلسة الحساب.' : 'Could not verify account session.')
        return
      }

      const session = data.session || null
      setViewerSession(session)

      if (session?.user?.id) {
        loadViewerProfiles(session.user.id)
      } else {
        setViewerProfiles([])
        setProfileStorageId('')
        setActiveProfile(null)
        setProfileUnlock(null)
        setPendingPinProfile(null)
        setProfilePin('')
        setProfilePinConfirm('')
        setProfilePinMessage('')
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return

      setViewerSession(session || null)

      if (session?.user?.id) {
        setTimeout(() => {
          if (mounted) loadViewerProfiles(session.user.id)
        }, 0)
      } else {
        setViewerProfiles([])
        setProfileStorageId('')
        setActiveProfile(null)
        setProfileUnlock(null)
        setPendingPinProfile(null)
        setProfilePin('')
        setProfilePinConfirm('')
        setProfilePinMessage('')
      }
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [lang])

  useEffect(() => {
    if (!adminAuthenticated) return
    let cancelled = false

    fetch('/api/admin/stremio-addons', {credentials:'same-origin'})
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Failed')
        if (!cancelled) setStremioAdminAddons(data.addons || [])
      })
      .catch(() => {
        if (!cancelled) setStremioAdminMessage(
          lang === 'ar' ? 'تعذر تحميل الإضافات.' : 'Could not load add-ons.'
        )
      })

    return () => { cancelled = true }
  }, [adminAuthenticated, lang])

  useEffect(() => {
    if (adminAuthenticated) return
    if (analyticsLastPathRef.current === routePath) return

    analyticsLastPathRef.current = routePath

    let visitorId = localStorage.getItem('movies7u_visitor_id')
    if (!visitorId) {
      visitorId = window.crypto?.randomUUID?.() ||
        'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = Math.random() * 16 | 0
          return (c === 'x' ? r : (r & 3 | 8)).toString(16)
        })
      localStorage.setItem('movies7u_visitor_id', visitorId)
    }

    const sendAnalytics = event => {
      fetch('/api/analytics/track', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId,
          page: routePath,
          event
        }),
        keepalive: true
      }).catch(() => {})
    }

    sendAnalytics('pageview')
    const timer = setInterval(() => sendAnalytics('heartbeat'), 30_000)

    return () => clearInterval(timer)
  }, [routePath, adminAuthenticated])

  useEffect(() => {
    if (!adminAuthenticated) {
      setAdminAnalytics(null)
      return
    }

    let cancelled = false

    const loadAnalytics = async () => {
      try {
        const response = await fetch('/api/admin/analytics', {
          credentials: 'same-origin',
          cache: 'no-store'
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Analytics unavailable')
        if (!cancelled) {
          setAdminAnalytics(data)
          setAdminAnalyticsError('')
        }
      } catch {
        if (!cancelled) {
          setAdminAnalyticsError(
            lang === 'ar' ? 'تعذر تحميل إحصائيات الزوار' : 'Could not load visitor analytics'
          )
        }
      }
    }

    loadAnalytics()
    const timer = setInterval(loadAnalytics, 15_000)

    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [adminAuthenticated, lang])





  useEffect(() => {
    let cancelled = false

    fetch('/api/hidden-content', { credentials: 'same-origin' })
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Request failed')
        if (!cancelled) setAdminHiddenIds(Array.isArray(data.hiddenIds) ? data.hiddenIds : [])
      })
      .catch(() => {
        if (!cancelled) setAdminContentMessage(
          lang === 'ar' ? 'تعذر تحميل قائمة الأعمال المخفية' : 'Could not load hidden content'
        )
      })

    return () => { cancelled = true }
  }, [lang])

  useEffect(() => {
    let cancelled = false

    async function loadHomepage() {
      setHomepageLoading(true)
      setHomepageError('')

      try {
        const response = await viewerApiFetch(`/api/homepage?language=${lang}`, {
          credentials: 'same-origin'
        })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Request failed')
        }

        if (!cancelled) setHomepageSections(data)
      } catch {
        if (!cancelled) {
          setHomepageError(
            lang === 'ar'
              ? 'تعذر تحميل أقسام الصفحة الرئيسية'
              : 'Could not load homepage sections'
          )
        }
      } finally {
        if (!cancelled) setHomepageLoading(false)
      }
    }

    loadHomepage()

    return () => { cancelled = true }
  }, [lang, viewerSession?.access_token, activeProfile?.id])

  const loadMoreRef = useRef(null)
  const loadingMoreRef = useRef(false)

  const t = translations[lang]
  const rtl = lang === 'ar'

  const isDetailRoute = /^\/(movie|tv)\/\d+\/?$/.test(routePath)
  const isWatchRoute = /^\/watch\/(movie|tv)\/\d+\/?$/.test(routePath)
  const isContentRoute = isDetailRoute || isWatchRoute
  const isMangaRoute = /^\/manga\/?$/.test(routePath)
  const isAdminRoute = /^\/admin\/?$/.test(routePath)
  const isAccountRoute = /^\/account\/?$/.test(routePath)

  useEffect(() => {
    const handlePopState = () => setRoutePath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (!isAdminRoute) {
      setAccountOpen(false)
      return
    }

    let cancelled = false
    setAdminMessage('')
    setAccountOpen(true)

    fetch('/api/admin/session', { credentials: 'same-origin' })
      .then(async response => {
        const data = await response.json()
        if (!cancelled) setAdminAuthenticated(Boolean(data.authenticated))
      })
      .catch(() => {
        if (!cancelled) {
          setAdminMessage(lang === 'ar' ? 'تعذر الاتصال بالسيرفر' : 'Server connection failed')
        }
      })

    return () => { cancelled = true }
  }, [isAdminRoute])

  useEffect(() => {
    const match = routePath.match(/^\/(?:watch\/)?(movie|tv)\/(\d+)\/?$/)

    if (!match) {
      setSelected(null)
      return
    }

    let cancelled = false
    setSelected(current => {
      const currentId = String(current?.id || '')
      const sameType = currentId.startsWith(match[1] + '-')
      const sameId = currentId.split('-').pop() === match[2]
      return current && sameType && sameId ? current : null
    })

    viewerApiFetch(`/api/details/${match[1]}/${match[2]}?lang=${lang}`)
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Details unavailable')
        if (!cancelled) setSelected(data)
      })
      .catch(error => {
        if (!cancelled) console.error('Details loading error:', error)
      })

    return () => { cancelled = true }
  }, [routePath, lang, viewerSession?.access_token, activeProfile?.id])

  useEffect(() => {
    if (!isMangaRoute && activeHomepageSection !== 'manga') return

    let cancelled = false
    setMangaLoading(true)
    setMangaError('')

    const params = new URLSearchParams({
      page: String(mangaPage)
    })
    if (mangaSearch) params.set('search', mangaSearch)

    fetch(`/api/manga?${params.toString()}`)
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Manga unavailable')
        return data
      })
      .then(data => {
        if (cancelled) return
        setMangaItems(current =>
          mangaPage === 1 ? (data.items || []) : [...current, ...(data.items || [])]
        )
        setMangaHasNext(Boolean(data.hasNextPage))
      })
      .catch(error => {
        if (!cancelled) setMangaError(error.message || 'Could not load manga')
      })
      .finally(() => {
        if (!cancelled) setMangaLoading(false)
      })

    return () => { cancelled = true }
  }, [isMangaRoute, activeHomepageSection, mangaPage, mangaSearch])

  useEffect(() => {
    if (!selectedManga) return
    let cancelled = false

    async function loadMangaChapters() {
      setMangaChapterLoading(true)
      setMangaChapterError('')
      setMangaDexId('')
      setMangaChapters([])

      try {
        const searchUrl = '/api/mangadex/search?title=' + encodeURIComponent(selectedManga.title)
        const searchResponse = await fetch(searchUrl)
        const searchData = await searchResponse.json()
        if (!searchResponse.ok) throw new Error(searchData.error || 'MangaDex search failed')

        const match = (searchData.items || []).find(item => item.matchScore === 3)
        if (!match) throw new Error('Exact manga match not found on MangaDex. Please try another title.')
        if (cancelled) return

        setMangaDexId(match.id)
        const chapterUrl = '/api/manga/' + match.id + '/chapters?lang=' + mangaLanguage
        const chapterResponse = await fetch(chapterUrl)
        const chapterData = await chapterResponse.json()
        if (!chapterResponse.ok) throw new Error(chapterData.error || 'Could not load chapters')

        if (!cancelled) {
          setMangaChapters(chapterData.chapters || [])
          if (!(chapterData.chapters || []).length) {
            setMangaChapterError('No chapters in this language.')
          }
        }
      } catch (error) {
        if (!cancelled) setMangaChapterError(error.message || 'Could not load manga')
      } finally {
        if (!cancelled) setMangaChapterLoading(false)
      }
    }

    loadMangaChapters()
    return () => { cancelled = true }
  }, [selectedManga, mangaLanguage])

  useEffect(() => {
    if (!selectedMangaChapter) return
    let cancelled = false

    async function loadReaderPages() {
      setMangaReaderLoading(true)
      setMangaReaderError('')
      setMangaReaderPages([])

      try {
        const url = '/api/mangadex/chapter/' + selectedMangaChapter.id + '/pages'
        const response = await fetch(url)
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Could not load pages')

        if (!cancelled) {
          setMangaReaderPages(data.pages || [])
          if (!(data.pages || []).length) {
            setMangaReaderError('No pages available for this chapter.')
          }
        }
      } catch (error) {
        if (!cancelled) setMangaReaderError(error.message || 'Could not load pages')
      } finally {
        if (!cancelled) setMangaReaderLoading(false)
      }
    }

    loadReaderPages()
    return () => { cancelled = true }
  }, [selectedMangaChapter])

  function openManga(item) {
    if (window.location.pathname !== '/manga') {
      window.history.pushState({}, '', '/manga')
      setRoutePath('/manga')
    }
    setSelectedManga(item)
    setMangaDexId('')
    setMangaChapters([])
    setMangaChapterError('')
    setSelectedMangaChapter(null)
    setMangaReaderPages([])
    setMangaReaderError('')
    window.scrollTo(0, 0)
  }

  function closeMangaDetails() {
    setSelectedManga(null)
    setSelectedMangaChapter(null)
    setMangaReaderPages([])
    setMangaDexId('')
    setMangaChapters([])
    window.scrollTo(0, 0)
  }

  function renderMangaCard(item) {
    return (
      <a
        className="manga-card"
        key={item.id}
        href="#manga-details"
        onClick={event => {
          event.preventDefault()
          openManga(item)
        }}
      >
        <div className="manga-cover">
          {item.cover && <img src={item.cover} alt={item.title} loading="lazy" />}
          <span className="manga-score">
            ★ {item.score ? (item.score / 10).toFixed(1) : '—'}
          </span>
        </div>
        <div className="manga-card-info">
          <h3>{item.title}</h3>
          <p>
            {item.year || '—'}
            {item.chapters ? ` · ${item.chapters} ${lang === 'ar' ? 'فصل' : 'chapters'}` : ''}
          </p>
          <div className="manga-tags">
            {(item.genres || []).slice(0, 2).map(tag => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      </a>
    )
  }

  function openMangaPage() {
    window.history.pushState({}, '', '/manga')
    setRoutePath('/manga')
    setMangaPage(1)
    setMangaSearch('')
    setMangaSearchInput('')
    window.scrollTo(0, 0)
  }

  function openWatchPage() {
    if (!selected?.tmdbId) return

    setShowInlinePlayer(true)
    setShowServerPicker(false)

    if (Capacitor.isNativePlatform()) {
      Immersive.enter().catch(() => {})
    }

    window.scrollTo(0, 0)

    const lockLandscape = () => {
      ScreenOrientation.lock({ orientation: 'landscape' }).catch(() => {})
    }

    try {
      if (!Capacitor.isNativePlatform() && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen()
          .then(lockLandscape)
          .catch(lockLandscape)
      } else {
        lockLandscape()
      }
    } catch {
      lockLandscape()
    }
  }

  function openItem(item) {
    const itemType = String(item.id).startsWith('tv-') ? 'tv' : 'movie'
    const id = item.tmdbId || String(item.id).split('-').pop()
    if (!/^\d+$/.test(String(id))) return

    const path = `/${itemType}/${id}`
    setSearchOpen(false)
    setSearchConfirmed(false)
    setSelected({
      ...item,
      desc: item.desc || item.overview || item.description || '',
      backdrop: item.backdrop || item.poster || ''
    })
    window.history.pushState({}, '', path)
    setRoutePath(path)
    window.scrollTo(0, 0)
  }

  function navigateToCatalog(nextType) {
    setActiveNav(nextType)
    setType(nextType)
    setGenre('')
    setQuery('')
    setSearchConfirmed(false)
    setYear('')
    setCountry('')
    setItems([])
    setPage(0)
    setTotalPages(1)
    setNotice('')
    setActiveHomepageSection('popular')

    if (nextType === 'anime') {
      selectGenre('', 'anime')
    }

    document.getElementById('categories')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  function openAccountRoute() {
    setActiveNav('account')
    window.history.pushState({}, '', '/account')
    setRoutePath('/account')
    setAccountMessage('')
    window.scrollTo(0, 0)
  }

  async function viewerSignUp(e) {
    e.preventDefault()
    if (accountBusy) return

    setAccountBusy(true)
    setAccountMessage('')

    try {
      const { data, error } = await supabase.auth.signUp({
        email: accountEmail.trim(),
        password: accountPassword
      })

      if (error) throw error

      if (!data.session) {
        setAccountMessage(
          lang === 'ar'
            ? 'تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيد التسجيل.'
            : 'Account created. Check your email to confirm registration.'
        )
      } else {
        setAccountMessage('')
      }
    } catch (error) {
      setAccountMessage(error.message)
    } finally {
      setAccountBusy(false)
    }
  }

  async function viewerSignIn(e) {
    e.preventDefault()
    if (accountBusy) return

    setAccountBusy(true)
    setAccountMessage('')

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: accountEmail.trim(),
        password: accountPassword
      })

      if (error) throw error
    } catch (error) {
      setAccountMessage(error.message)
    } finally {
      setAccountBusy(false)
    }
  }

  async function viewerGoogleSignIn() {
    if (accountBusy) return

    setAccountBusy(true)
    setAccountMessage('')

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/account'
        }
      })

      if (error) throw error
    } catch (error) {
      setAccountMessage(error.message)
      setAccountBusy(false)
    }
  }

  async function viewerSignOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setAccountMessage(error.message)
      return
    }

    setProfileStorageId('')
    setActiveProfile(null)
    setProfileUnlock(null)
    setPendingPinProfile(null)
    setProfilePin('')
    setProfilePinConfirm('')
    setProfilePinMessage('')
    setViewerProfiles([])
    setAccountPassword('')
    setAccountMessage('')
  }

  async function viewerApiFetch(url, options = {}) {
    const accessToken = viewerSession?.access_token
    const headers = new Headers(options.headers || {})

    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`)
    }

    if (activeProfile?.id) {
      headers.set('X-Profile-Id', String(activeProfile.id))
    }

    if (profileUnlock?.profileId === String(activeProfile?.id) && profileUnlock?.token) {
      headers.set('X-Profile-Unlock', profileUnlock.token)
    }

    return fetch(url, { ...options, headers })
  }


  function startProfileTransition(profile, unlockToken = '') {
    if (profileTransition) return

    setProfileTransition(profile)

    window.setTimeout(() => {
      activateViewerProfile(profile, unlockToken)
      setProfileTransition(null)
    }, 1500)
  }

  function activateViewerProfile(profile, unlockToken = '') {
    const id = String(profile.id)
    const migrationKey = `movies7u-profile-data-migrated-${viewerSession.user.id}`
    const migrateLegacy = !localStorage.getItem(migrationKey)

    const readRaw = (key, legacy, fallback) =>
      localStorage.getItem(`${key}-${id}`) ??
      (migrateLegacy ? localStorage.getItem(legacy) : null) ??
      fallback

    const readList = (key, legacy) => {
      try { return JSON.parse(readRaw(key, legacy, '[]')) }
      catch { return [] }
    }

    setLang(readRaw('movies7u-language', 'movies7u-language', 'en'))
    setTheme(readRaw('movies7u-theme', 'movies7u-theme', 'dark'))
    setWatchlist(readList('movies7u-watchlist', 'movies7u-watchlist'))
    setContinueWatching(readList('movies7u-continue-watching', 'movies7u-continue-watching'))
    setWatchRegion(readRaw('movies7u-watch-region', 'movies7u-watch-region', ''))

    if (migrateLegacy) localStorage.setItem(migrationKey, '1')

    setProfileStorageId(id)
    setProfileUnlock(unlockToken ? { profileId: id, token: unlockToken } : null)
    setActiveProfile(profile)
    localStorage.setItem('movies7u-active-profile-' + viewerSession.user.id, profile.id)
    setPendingPinProfile(null)
    setProfilePin('')
    setProfilePinConfirm('')
    setProfilePinMessage('')
    setAccountMessage('')
    goHome()
  }

  async function handleProfileSelect(profile, setupIfMissing = false) {
    setProfilePinMessage('')
    setProfilePin('')
    setProfilePinConfirm('')

    if (profile.is_kids) {
      startProfileTransition(profile)
      return
    }

    setProfilePinBusy(true)
    try {
      const { data, error } = await supabase.rpc('profile_pin_is_set', {
        p_profile_id: profile.id
      })

      if (error) throw error

      if (data) {
        setProfilePinMode('verify')
        setPendingPinProfile(profile)
      } else if (setupIfMissing) {
        setProfilePinMode('setup')
        setPendingPinProfile(profile)
      } else {
        startProfileTransition(profile)
      }
    } catch (error) {
      setAccountMessage(
        lang === 'ar'
          ? 'تعذر التحقق من حماية الملف. حاول مرة أخرى.'
          : 'Could not check profile protection. Please try again.'
      )
    } finally {
      setProfilePinBusy(false)
    }
  }

  async function createViewerProfile(event) {
    event.preventDefault()
    if (!creatingProfileNumber || createProfileBusy) return

    const name = newProfileName.trim()
    if (!name || name.length > 30) {
      setCreateProfileMessage(
        lang === 'ar' ? 'اكتب اسماً من 1 إلى 30 حرفاً.' : 'Enter a name between 1 and 30 characters.'
      )
      return
    }

    setCreateProfileBusy(true)
    setCreateProfileMessage('')

    try {
      const { data, error } = await supabase.rpc('create_viewer_profile', {
        p_name: name,
        p_avatar: newProfileAvatar,
        p_profile_number: creatingProfileNumber
      })

      if (error) throw error

      const profile = Array.isArray(data) ? data[0] : data
      if (!profile?.id) throw new Error('Profile was not returned')

      setViewerProfiles(current => [
        ...current.filter(item => item.id !== profile.id),
        profile
      ].sort((a, b) => a.profile_number - b.profile_number))

      setCreatingProfileNumber(null)
      setNewProfileName('')
      setNewProfileAvatar('👤')
      const shouldUsePin = newProfileUsePin
      setNewProfileUsePin(false)

      await handleProfileSelect(profile, shouldUsePin)
    } catch (error) {
      console.error('Create profile error:', error)
      setCreateProfileMessage(
        error?.message || (lang === 'ar' ? 'تعذر إنشاء الملف الشخصي.' : 'Could not create profile.')
      )
    } finally {
      setCreateProfileBusy(false)
    }
  }

  async function submitProfilePin(event) {
    event.preventDefault()
    if (!pendingPinProfile || profilePinBusy) return

    if (!/^\d{4}$/.test(profilePin)) {
      setProfilePinMessage(lang === 'ar' ? 'أدخل رمزاً من 4 أرقام.' : 'Enter a 4-digit PIN.')
      return
    }

    if (profilePinMode === 'setup' && profilePin !== profilePinConfirm) {
      setProfilePinMessage(lang === 'ar' ? 'الرمزان غير متطابقين.' : 'The PINs do not match.')
      return
    }

    setProfilePinBusy(true)
    setProfilePinMessage('')

    try {
      if (profilePinMode === 'setup') {
        const { error } = await supabase.rpc('set_profile_pin', {
          p_profile_id: pendingPinProfile.id,
          p_pin: profilePin,
          p_current_pin: null
        })
        if (error) throw error
      }

      const response = await fetch('/api/profile-pin/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${viewerSession.access_token}`,
          'X-Profile-Id': String(pendingPinProfile.id)
        },
        body: JSON.stringify({
          profileId: pendingPinProfile.id,
          pin: profilePin
        })
      })

      const result = await response.json().catch(() => ({}))
      if (!response.ok || !result.success || !result.unlockToken) {
        throw new Error(result.error || 'PIN verification failed')
      }

      startProfileTransition(pendingPinProfile, result.unlockToken)
    } catch (error) {
      console.error('Profile PIN error:', error)
      setProfilePinMessage(
        String(error?.message || 'Unknown PIN error')
      )
      setProfilePin('')
      setProfilePinConfirm('')
    } finally {
      setProfilePinBusy(false)
    }
  }

  function openProfileEdit() {
    if (!activeProfile) return
    setProfileEditName(activeProfile.name || '')
    setProfileEditAvatar(activeProfile.avatar || '👤')
    setProfileEditMessage('')
    setProfileEditOpen(true)
  }

  async function saveProfileDetails(event) {
    event.preventDefault()
    if (!activeProfile || profileEditBusy) return

    const name = profileEditName.trim()
    if (!name) {
      setProfileEditMessage(lang === 'ar' ? 'أدخل اسم الملف.' : 'Enter a profile name.')
      return
    }

    setProfileEditBusy(true)
    setProfileEditMessage('')

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ name, avatar: profileEditAvatar })
        .eq('id', activeProfile.id)
        .eq('user_id', viewerSession.user.id)
        .select('*')
        .single()

      if (error) throw error

      setActiveProfile(data)
      setViewerProfiles(current =>
        current.map(profile => profile.id === data.id ? { ...profile, ...data } : profile)
      )
      setProfileEditOpen(false)
    } catch (error) {
      console.error('Profile update error:', error)
      setProfileEditMessage(error?.message || (lang === 'ar' ? 'تعذر تحديث الملف.' : 'Could not update profile.'))
    } finally {
      setProfileEditBusy(false)
    }
  }

  async function openProfilePinSettings(mode = 'change') {
    if (!activeProfile || activeProfile.is_kids) return

    setProfilePinSettingsMode(mode)
    setProfilePinSettingsOpen(true)
    setProfilePinMessage('')
    setSettingsCurrentPin('')
    setSettingsNewPin('')
    setSettingsConfirmPin('')
    setProfilePinBusy(true)

    try {
      const { data, error } = await supabase.rpc('profile_pin_is_set', {
        p_profile_id: activeProfile.id
      })
      if (error) throw error
      setProfilePinHasPin(Boolean(data))
    } catch (error) {
      setProfilePinMessage(
        error?.message || (lang === 'ar' ? 'تعذر قراءة حالة الحماية.' : 'Could not load PIN status.')
      )
    } finally {
      setProfilePinBusy(false)
    }
  }

  async function saveProfilePinSettings(event) {
    event.preventDefault()
    if (!activeProfile || activeProfile.is_kids || profilePinBusy) return

    const removing = profilePinSettingsMode === 'remove' && profilePinHasPin

    if (profilePinSettingsMode === 'remove' && !profilePinHasPin) {
      setProfilePinMessage(lang === 'ar' ? 'هذا الملف غير محمي برمز PIN.' : 'This profile has no PIN to remove.')
      return
    }

    if (profilePinHasPin && !/^\d{4}$/.test(settingsCurrentPin)) {
      setProfilePinMessage(lang === 'ar' ? 'أدخل رمز PIN الحالي المكون من 4 أرقام.' : 'Enter your current 4-digit PIN.')
      return
    }

    if (!removing) {
      if (!/^\d{4}$/.test(settingsNewPin)) {
        setProfilePinMessage(lang === 'ar' ? 'أدخل رمزاً جديداً من 4 أرقام.' : 'Enter a new 4-digit PIN.')
        return
      }
      if (settingsNewPin !== settingsConfirmPin) {
        setProfilePinMessage(lang === 'ar' ? 'الرمزان غير متطابقين.' : 'The PINs do not match.')
        return
      }
    }

    setProfilePinBusy(true)
    setProfilePinMessage('')

    try {
      if (removing) {
        const { data, error } = await supabase.rpc('remove_profile_pin', {
          p_profile_id: activeProfile.id,
          p_current_pin: settingsCurrentPin
        })
        if (error) throw error
        if (data !== true) {
          throw new Error(lang === 'ar' ? 'الرمز الحالي غير صحيح أو الحساب مقفل مؤقتاً.' : 'Current PIN is incorrect or temporarily locked.')
        }

        setProfileUnlock(null)
        setProfilePinHasPin(false)
        setProfilePinMessage(lang === 'ar' ? 'تمت إزالة رمز الحماية بنجاح.' : 'PIN removed successfully.')
      } else {
        const { data, error } = await supabase.rpc('set_profile_pin', {
          p_profile_id: activeProfile.id,
          p_pin: settingsNewPin,
          p_current_pin: profilePinHasPin ? settingsCurrentPin : null
        })
        if (error) throw error
        if (data !== true) throw new Error('Could not save PIN')

        const response = await fetch('/api/profile-pin/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${viewerSession.access_token}`,
            'X-Profile-Id': String(activeProfile.id)
          },
          body: JSON.stringify({
            profileId: activeProfile.id,
            pin: settingsNewPin
          })
        })

        const result = await response.json().catch(() => ({}))
        if (!response.ok || !result.success || !result.unlockToken) {
          throw new Error(result.error || 'PIN verification failed')
        }

        setProfileUnlock({
          profileId: String(activeProfile.id),
          token: result.unlockToken
        })
        setProfilePinHasPin(true)
        setProfilePinMessage(lang === 'ar' ? 'تم حفظ رمز الحماية بنجاح.' : 'PIN saved successfully.')
      }

      setSettingsCurrentPin('')
      setSettingsNewPin('')
      setSettingsConfirmPin('')
    } catch (error) {
      console.error('Profile PIN settings error:', error)
      setProfilePinMessage(error?.message || (lang === 'ar' ? 'تعذر تحديث الحماية.' : 'Could not update PIN.'))
    } finally {
      setProfilePinBusy(false)
    }
  }

  function goHome() {
    setActiveNav('home')
    window.history.pushState({}, '', '/')
    setRoutePath('/')
    setSelected(null)
    window.scrollTo(0, 0)
  }

  function closeAdminRoute() {
    window.history.pushState({}, '', '/')
    setRoutePath('/')
    setAccountOpen(false)
    setAdminPasswordInput('')
    window.scrollTo(0, 0)
  }


  useEffect(() => {
    if (activeProfile?.id && profileStorageId === String(activeProfile.id)) {
      localStorage.setItem(`movies7u-continue-watching-${profileStorageId}`, JSON.stringify(continueWatching.slice(0, 12)))
    }
  }, [continueWatching, activeProfile?.id, profileStorageId])

  useEffect(() => {
    if (!activeProfile?.id || profileStorageId !== String(activeProfile.id)) return
    localStorage.setItem(`movies7u-theme-${profileStorageId}`, theme)
  }, [theme, activeProfile?.id, profileStorageId])

  useEffect(() => {
    if (!activeProfile?.id || profileStorageId !== String(activeProfile.id)) return
    localStorage.setItem(`movies7u-language-${profileStorageId}`, lang)
  }, [lang, activeProfile?.id, profileStorageId])

  useEffect(() => {
    if (!activeProfile?.id || profileStorageId !== String(activeProfile.id)) return
    localStorage.setItem(`movies7u-watchlist-${profileStorageId}`, JSON.stringify(watchlist))
  }, [watchlist, activeProfile?.id, profileStorageId])

  useEffect(() => {
    if (!activeProfile?.id || profileStorageId !== String(activeProfile.id)) return
    localStorage.setItem(`movies7u-watch-region-${profileStorageId}`, watchRegion)
  }, [watchRegion, activeProfile?.id, profileStorageId])

  useEffect(() => {
    if (!selected || !selected.tmdbId || !isContentRoute) return

    const type = String(selected.id || '').startsWith('tv-') ? 'tv' : 'movie'
    const id = String(selected.tmdbId)

    const entry = {
      id: type + '-' + id,
      tmdbId: id,
      title: selected.title || selected.name || 'Untitled',
      poster: selected.poster || (
        selected.poster_path
          ? 'https://image.tmdb.org/t/p/w500' + selected.poster_path
          : ''
      ),
      kind: type === 'tv' ? 'مسلسل' : 'فيلم',
      season: selectedSeason,
      episode: selectedEpisode,
      progressKey: type === 'tv'
        ? `${id}-${selectedSeason}-${selectedEpisode}`
        : id
    }

    setContinueWatching(old => {
      const previous = old.find(item => item.id === entry.id)
      const sameProgress = previous?.progressKey === entry.progressKey

      return [{
        ...previous,
        ...entry,
        currentTime: sameProgress ? (previous.currentTime || 0) : 0,
        duration: sameProgress ? (previous.duration || 0) : 0,
        progress: sameProgress ? (previous.progress || 0) : 0
      }, ...old.filter(item => item.id !== entry.id)].slice(0, 12)
    })
  }, [selected, isContentRoute, selectedSeason, selectedEpisode])


  useEffect(() => {
    if (!selected?.tmdbId || !isContentRoute) return

    const mediaType = String(selected.id || '').startsWith('tv-') ? 'tv' : 'movie'
    const itemId = mediaType + '-' + selected.tmdbId
    const progressKey = mediaType === 'tv'
      ? `${selected.tmdbId}-${selectedSeason}-${selectedEpisode}`
      : String(selected.tmdbId)

    let currentTime = 0
    let duration = 0

    const readSeconds = value => {
      if (typeof value === 'number') return value
      if (value && typeof value === 'object') {
        return Number(
          value.currentTime ??
          value.duration ??
          value.time ??
          value.seconds ??
          0
        )
      }
      return Number(value) || 0
    }

    const saveProgress = () => {
      if (!Number.isFinite(currentTime) || !Number.isFinite(duration)) return
      if (duration <= 0 || currentTime < 0) return

      const progress = Math.max(0, Math.min(100, (currentTime / duration) * 100))

      setContinueWatching(old => old.map(item =>
        item.id === itemId && item.progressKey === progressKey
          ? {
              ...item,
              currentTime,
              duration,
              progress: Math.round(progress * 10) / 10
            }
          : item
      ))
    }

    const handlePlayerMessage = event => {
      const data = event.data
      if (!data || typeof data !== 'object') return

      // BingeAPI
      if (
        selectedPlayer === 'binge' &&
        event.origin === 'https://bingeapi.st' &&
        data.source === 'bingeapi_player'
      ) {
        if (data.event === 'time') {
          currentTime = readSeconds(data.info)
        } else if (data.event === 'duration') {
          duration = readSeconds(data.info)
        } else if (data.event === 'ended' && duration > 0) {
          currentTime = duration
        }

        saveProgress()
        return
      }

      // VidRift
      if (
        selectedPlayer === 'vidrift' &&
        event.origin === 'https://embed.vidrift.net' &&
        (
          data.type === 'vidrift:progress' ||
          data.type === 'vidrift:state' ||
          data.type === 'vidrift:paused'
        )
      ) {
        if (data.tmdbId != null && String(data.tmdbId) !== String(selected.tmdbId)) return
        if (data.mediaType && data.mediaType !== mediaType) return

        if (data.season != null && Number(data.season) !== Number(selectedSeason)) return
        if (data.episode != null && Number(data.episode) !== Number(selectedEpisode)) return

        if (Number.isFinite(Number(data.currentTime))) {
          currentTime = Number(data.currentTime)
        }
        if (Number.isFinite(Number(data.duration)) && Number(data.duration) > 0) {
          duration = Number(data.duration)
        }

        saveProgress()
      }
    }

    window.addEventListener('message', handlePlayerMessage)
    return () => window.removeEventListener('message', handlePlayerMessage)
  }, [selected, isContentRoute, selectedPlayer, selectedSeason, selectedEpisode])

  function removeContinueWatching(id) {
    setContinueWatching(old => old.filter(item => item.id !== id))
  }

  function resumeContinueWatching(item) {
    setSelectedSeason(Number(item.season) || 1)
    setSelectedEpisode(Number(item.episode) || 1)
    openItem(item)
  }

  const mediaType = selected && String(selected.id).startsWith('tv-') ? 'tv' : 'movie'
  const yapgridUrl = selected?.tmdbId
    ? mediaType === 'tv'
      ? `https://yapgrid.com/embed/tv/${selected.tmdbId}/${selectedSeason}/${selectedEpisode}?autoplay=1`
      : `https://yapgrid.com/embed/movie/${selected.tmdbId}?autoplay=1`
    : ''

  const embedWaveUrl = selected?.tmdbId
    ? mediaType === 'tv'
      ? `https://embedwave.cc/embed/tv/${selected.tmdbId}/${selectedSeason}/${selectedEpisode}`
      : `https://embedwave.cc/embed/movie/${selected.tmdbId}`
    : ''

  const vidLinkUrl = selected?.tmdbId
    ? mediaType === 'tv'
      ? `https://vidlink.pro/tv/${selected.tmdbId}/${selectedSeason}/${selectedEpisode}`
      : `https://vidlink.pro/movie/${selected.tmdbId}`
    : ''

  const vidRiftUrl = selected?.tmdbId
    ? mediaType === 'tv'
      ? `https://embed.vidrift.net/embed/tv/${selected.tmdbId}/${selectedSeason}/${selectedEpisode}`
      : `https://embed.vidrift.net/embed/movie/${selected.tmdbId}`
    : ''

  const autoEmbedUrl = selected?.tmdbId
    ? mediaType === 'tv'
      ? `https://autoembed.me/tv/tmdb/${selected.tmdbId}-${selectedSeason}-${selectedEpisode}`
      : `https://autoembed.me/movie/tmdb/${selected.tmdbId}`
    : ''

  const embedHeavenUrl = selected?.tmdbId
    ? mediaType === 'tv'
      ? `https://player.embedheaven.st/tv/${selected.tmdbId}/${selectedSeason}/${selectedEpisode}?showServersTab=0&autoSubs=1&subLang=ar&doubleTapSeek=1&color=EF4054`
      : `https://player.embedheaven.st/movie/${selected.tmdbId}?showServersTab=0&autoSubs=1&subLang=ar&doubleTapSeek=1&color=EF4054`
    : ''


  useEffect(() => {
    if (!selected || !selected.tmdbId) {
      setBingeUrl('')
      return
    }

    const mediaType = String(selected.id).startsWith('tv-') ? 'tv' : 'movie'
    let url = 'https://bingeapi.st/embed/' + mediaType + '/' + selected.tmdbId

    if (mediaType === 'tv') {
      url += '/' + selectedSeason + '/' + selectedEpisode
    }

    url += '?sub_lang=ara&sub_os=1&theme=dark'
    setBingeUrl(url)
  }, [selected, selectedSeason, selectedEpisode])



  useEffect(() => {
    if (!selected || !selected.tmdbId) {
      setSeasons([])
      setSeasonsForId('')
      return
    }

    const mediaType = String(selected.id).startsWith('tv-') ? 'tv' : 'movie'

    if (mediaType === 'movie') {
      setSeasons([])
      setSeasonsForId('')
      setSelectedSeason(1)
      setSelectedEpisode(1)
      return
    }

    let cancelled = false

    async function loadSeasons() {
      setSeasons([])
      setSeasonsForId('')
      setSelectedSeason(1)
      setSelectedEpisode(1)

      try {
        const response = await viewerApiFetch('/api/tv/' + selected.tmdbId + '/seasons')
        const data = await response.json()

        if (!response.ok) throw new Error(data.error || 'Season loading failed')
        if (cancelled) return

        const list = data.seasons || []
        setSeasons(list)
        setSeasonsForId(String(selected.tmdbId))

        if (list.length) {
          setSelectedSeason(list[0].season_number)
        } else {
        }
      } catch (error) {
      }
    }

    loadSeasons()
    return () => { cancelled = true }
  }, [selected])

  useEffect(() => {
    let cancelled = false
    const id = selected?.tmdbId
    const isTV = String(selected?.id || '').startsWith('tv-')

    setFillerEpisodes([])

    if (!id || !isTV) return

    viewerApiFetch('/api/tv/' + id + '/fillers')
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error('Filler data unavailable')
        if (!cancelled && data.supported) {
          setFillerEpisodes(data.episodes || [])
        }
      })
      .catch(error => {
        if (!cancelled) console.warn('Filler data:', error)
      })

    return () => { cancelled = true }
  }, [selected?.tmdbId, selected?.id])

  function chooseLanguage(next) {
    setLang(next)
    setLanguageMenuOpen(false)
  }

  useEffect(() => {
    let cancelled = false
    const term = query.trim()

    if (!term) {
      setMainMangaResults([])
      setMainMangaLoading(false)
      setMainMangaError('')
      return
    }

    const timer = setTimeout(async () => {
      setMainMangaLoading(true)
      setMainMangaError('')
      try {
        const params = new URLSearchParams({ page: '1', search: term })
        const response = await fetch(`/api/manga?${params.toString()}`)
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Manga search failed')
        if (!cancelled) setMainMangaResults(data.items || [])
      } catch (error) {
        if (!cancelled) {
          setMainMangaResults([])
          setMainMangaError(error.message || 'Manga search failed')
        }
      } finally {
        if (!cancelled) setMainMangaLoading(false)
      }
    }, 350)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query])

  useEffect(() => {
    let cancelled = false
    const term = query.trim()

    if (!term) {
      setItems([])
      setPage(0)
      setTotalPages(1)
      setBusy(false)
      setNotice('')
      return
    }

    const timer = setTimeout(async () => {
      setBusy(true)
      setNotice('')
      setPage(0)

      try {
        const params = new URLSearchParams({
          type,
          query: term,
          page: '1'
        })
        const response = await viewerApiFetch(`/api/discover?${params}`)
        const data = await response.json()

        if (!response.ok) throw new Error(data.error || 'Search failed')
        if (cancelled) return

        setItems(data.results || [])
        setPage(data.page || 1)
        setTotalPages(data.totalPages || 1)
        setNotice(
          lang === 'ar'
            ? `نتائج البحث: ${(data.results || []).length}`
            : `Search results: ${(data.results || []).length}`
        )
      } catch (error) {
        if (!cancelled) {
          setItems([])
          setNotice(`${t.error}: ${error.message}`)
        }
      } finally {
        if (!cancelled) setBusy(false)
      }
    }, 350)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, type, viewerSession?.access_token, activeProfile?.id])


  async function selectGenre(id, selectedType = type) {
    setGenre(id)
    setQuery('')
    setSearchConfirmed(false)
    setYear('')
    setCountry('')
    setItems([])
    setPage(0)
    setTotalPages(1)
    setNotice('')

    if (!id && selectedType !== 'anime') return

    setBusy(true)
    try {
      const params = new URLSearchParams({
        type: selectedType,
        genre: id,
        page: '1'
      })

      const response = await viewerApiFetch(`/api/discover?${params}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'TMDB request failed')
      }

      const results = data.results || []
      setItems(results)
      setPage(data.page || 1)
      setTotalPages(data.totalPages || 1)

      try {
        localStorage.setItem('movies7u-tmdb-movies', JSON.stringify(results))
      } catch {}
    } catch (error) {
      setNotice(`${t.error}: ${error.message}`)
    } finally {
      setBusy(false)
    }
  }

  async function loadMore() {
    if (busy || loadingMoreRef.current || page >= totalPages) return

    loadingMoreRef.current = true
    setBusy(true)
    setNotice('')

    const nextPage = page + 1
    const params = new URLSearchParams({
      type,
      page: String(nextPage)
    })
    if (query.trim()) params.set('query', query.trim())

    if (year) params.set('year', year)
    if (country) params.set('country', country)
    if (genre) params.set('genre', genre)

    try {
      const response = await viewerApiFetch(`/api/discover?${params}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'TMDB request failed')

      setItems(previous => {
        const map = new Map(previous.map(item => [String(item.id), item]))
        for (const item of data.results || []) {
          map.set(String(item.id), item)
        }
        const merged = [...map.values()]
        try {
          localStorage.setItem('movies7u-tmdb-movies', JSON.stringify(merged))
        } catch {
          setNotice('Storage is full. Some results may not be saved.')
        }
        return merged
      })

      setPage(data.page || nextPage)
      setTotalPages(data.totalPages || totalPages)
      setNotice(`${t.page} ${data.page || nextPage}`)
    } catch (error) {
      setNotice(`${t.error}: ${error.message}`)
    } finally {
      loadingMoreRef.current = false
      setBusy(false)
    }
  }

  useEffect(() => {
    const target = loadMoreRef.current
    if (!target || busy || page === 0 || page >= totalPages) return

    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) loadMore()
    }, { rootMargin: '500px' })

    observer.observe(target)
    return () => observer.disconnect()
  }, [busy, page, totalPages])

  useEffect(() => {
    if (!selected || !selected.tmdbId || !watchRegion) {
      setWatchData(null)
      setWatchError('')
      return
    }

    let cancelled = false
    const mediaType = String(selected.id).startsWith('tv-') ? 'tv' : 'movie'

    async function loadWatchProviders() {
      setWatchLoading(true)
      setWatchData(null)
      setWatchError('')

      try {
        const response = await viewerApiFetch(
          `/api/watch/${mediaType}/${selected.tmdbId}?region=${watchRegion}`
        )
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Request failed')
        if (!cancelled) setWatchData(data)
      } catch {
        if (!cancelled) setWatchError(t.watchError)
      } finally {
        if (!cancelled) setWatchLoading(false)
      }
    }

    loadWatchProviders()
    return () => { cancelled = true }
  }, [selected, watchRegion, viewerSession?.access_token, activeProfile?.id])



  const visibleItems = useMemo(() => {
    return items.filter(item =>
      !adminHiddenIds.includes(String(item.id))
    )
  }, [items, adminHiddenIds])


  const adminContentItems = useMemo(() => {
    const prefix = adminContentType === 'movie' ? 'movie-' : 'tv-'
    const search = adminContentSearch.trim().toLowerCase()

    return items.filter(item => {
      const id = String(item.id || '')
      const title = String(item.title || '') + ' ' + String(item.originalTitle || '')
      return id.startsWith(prefix) && title.toLowerCase().includes(search)
    })
  }, [items, adminContentType, adminContentSearch])

  const yearOptions = []
  for (let y = new Date().getFullYear(); y >= 1900; y--) yearOptions.push(y)

  const selectedGenre = genres.find(item => item[2] === genre)
  const selectedCountry = countries.find(item => item[2] === country)

  const renderHomepageCard = item => (
    <button className="movie-card" key={item.id} onClick={() => openItem(item)}>
      <div className="poster">
        {item.poster && (
          <img
            src={item.poster}
            alt={item.title}
            loading="lazy"
            onError={event => {
              event.currentTarget.style.display = 'none'
              event.currentTarget.parentElement.classList.add('poster-fallback')
            }}
          />
        )}
        <span className="poster-kind">
          {lang === 'ar' ? item.kind : (item.kind === 'مسلسل' ? 'TV Show' : 'Movie')}
        </span>
        <span className="poster-rating">★ {item.rating}</span>
        <span className="poster-hover">{t.details}</span>
      </div>
      <span className="card-title">{item.title}</span>
      <span className="card-subtitle">{item.year || '—'} <i>•</i> {item.genre || '—'}</span>
    </button>
  )

  const homepageSectionConfig = [
    { key: 'popular', ar: 'الأكثر شعبية', en: 'Most Popular' },
    { key: 'featured', ar: 'الأعمال المميزة', en: 'Featured' },
    { key: 'latest', ar: 'الأنمي', en: 'Anime' },
    { key: 'series', ar: 'المسلسلات', en: 'TV Series' },
    { key: 'topRated', ar: 'الأعلى تقييماً', en: 'Top Rated' },
    { key: 'manga', ar: 'المانجا', en: 'Manga', emoji: '漫' }
  ]

  return (
    <div
      className="app-shell"
      onPointerDown={event => {
        const active = document.activeElement
        if (
          active?.classList?.contains('movies7u-hero-search-input') &&
          !event.target.closest('.movies7u-hero-search-input')
        ) {
          active.blur()
        }
      }}
      dir={rtl ? 'rtl' : 'ltr'}
      lang={lang}
      style={{
        "--movies7u-hero-bg": currentHeroItem?.backdrop || currentHeroItem?.poster
          ? `url("${currentHeroItem.backdrop || currentHeroItem.poster}")`
          : "none"
      }}
    >



      {profileTransition && (
        <div className="profile-transition-overlay" dir={rtl ? 'rtl' : 'ltr'}>
          <div className="profile-transition-content">
            <div className="profile-transition-ring">
              <div className={`profile-transition-avatar ${profileTransition.is_kids ? 'kids' : ''}`}>
                {profileTransition.is_kids ? '🧸' : (profileTransition.avatar || '👤')}
              </div>
            </div>
            <strong>{profileTransition.name}</strong>
            <p>{lang === 'ar' ? 'جارٍ الدخول إلى ملفك...' : 'Entering your profile...'}</p>
          </div>
        </div>
      )}

      {((isContentRoute && !isWatchRoute) || isMangaRoute) && (
        <header className="movies7u-inner-header" dir="ltr">
          <div className="inner-header-language">
            <button
              type="button"
              className="inner-header-icon"
              onClick={() => setLanguageMenuOpen(open => !open)}
              aria-label={lang === 'ar' ? 'اختيار اللغة' : 'Choose language'}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9"/>
                <path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-3-3.5-6-3.5-9s1-6 3.5-9Z"/>
              </svg>
              <span>{lang === 'ar' ? 'English' : 'عربي'}</span>
            </button>

            {languageMenuOpen && (
              <div className="inner-header-language-menu">
                <button className={lang === 'ar' ? 'active' : ''} onClick={() => { chooseLanguage('ar'); setLanguageMenuOpen(false) }}>العربية</button>
                <button className={lang === 'en' ? 'active' : ''} onClick={() => { chooseLanguage('en'); setLanguageMenuOpen(false) }}>English</button>
              </div>
            )}
          </div>

          <a
            className="inner-header-brand"
            href="/"
            onClick={event => { event.preventDefault(); goHome() }}
            aria-label="MOVIES7U"
          >
            <span className="inner-header-brand-name">MOVIES<b>7U</b></span>
            <small>YOUR CINEMA SPACE</small>
          </a>

          <div className="inner-header-search">
            <button
              type="button"
              className="inner-header-icon"
              onClick={() => setSearchOpen(open => !open)}
              aria-label={lang === 'ar' ? 'بحث' : 'Search'}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8"/>
                <path d="m16 16 5 5"/>
              </svg>
            </button>

            {searchOpen && (
              <div className="inner-header-search-panel">
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={e => {
                    setQuery(e.target.value)
                    setSearchConfirmed(Boolean(e.target.value.trim()))
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Escape') setSearchOpen(false)
                  }}
                  placeholder={lang === 'ar' ? 'ابحث عن فيلم أو مسلسل...' : 'Search movies or series...'}
                />
                {query.trim() && searchConfirmed && visibleItems.length > 0 && (
                  <div className="inner-header-suggestions">
                    {visibleItems.slice(0, 6).map(item => (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => {
                          openItem(item)
                          setSearchOpen(false)
                          setSearchConfirmed(false)
                        }}
                      >
                        {item.poster && <img src={item.poster} alt=""/>}
                        <span>{item.title}<small>{item.year || '—'}</small></span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>
      )}

      {!isContentRoute && !isAccountRoute && <>
      <main id="home">
        {!isMangaRoute && !isWatchRoute && <>
<section className="hero netflix-hero">

          <div className="hero-visual">
<div className="movies7u-hero-brand">
  <a href="/" onClick={event => { event.preventDefault(); goHome() }} aria-label="MOVIES7U">
    <span className="movies7u-hero-brand-name">MOVIES<b>7U</b></span>
    <span className="movies7u-hero-brand-tagline">YOUR CINEMA SPACE</span>
  </a>
</div>

<div className="movies7u-hero-search">
  <button
    type="button"
    className="movies7u-search-toggle"
    onClick={() => setSearchOpen(open => !open)}
    aria-label={lang === 'ar' ? 'بحث' : 'Search'}
    title={lang === 'ar' ? 'بحث' : 'Search'}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </svg>
  </button>

  {searchOpen && (
    <input
      className="movies7u-hero-search-input"
      type="search"
      autoFocus
      value={query}
      onChange={e => {
        setQuery(e.target.value)
        setSearchConfirmed(Boolean(e.target.value.trim()))
      }}
      placeholder={lang === 'ar' ? 'ابحث عن فيلم أو مسلسل...' : 'Search movies or series...'}
      aria-label={lang === 'ar' ? 'البحث' : 'Search'}
    />
  )}

  {searchOpen && (
    <button
      type="button"
      className="movies7u-search-close"
      onClick={() => {
        setSearchOpen(false)
        setQuery('')
        setSearchConfirmed(false)
      }}
      aria-label="Close search"
    >×</button>
  )}

  {searchOpen && query.trim() && searchConfirmed && !selected && visibleItems.length > 0 && (
    <div className="movies7u-search-suggestions">
      {visibleItems.slice(0, 6).map(item => (
        <button
          type="button"
          className="movies7u-search-suggestion"
          key={item.id}
          onClick={() => {
            openItem(item)
            setSearchOpen(false)
            setSearchConfirmed(false)
          }}
        >
          {item.poster && <img src={item.poster} alt="" />}
          <span className="suggestion-info">
            <strong>{item.title}</strong>
            <small>{item.year || '—'} · {item.kind || ''}</small>
          </span>
        </button>
      ))}
    </div>
  )}
</div>

<div className="language-picker">
            <button
              className="filter language-toggle"
              onClick={() => setLanguageMenuOpen(open => !open)}
              title={lang === "ar" ? "اختيار اللغة" : "Choose language"}
              aria-label={lang === "ar" ? "اختيار اللغة" : "Choose language"}
              aria-expanded={languageMenuOpen}
            >
              <svg className="language-globe" viewBox="0 0 24 24" aria-hidden="true">
  <circle cx="12" cy="12" r="9" />
  <path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3Z" />
</svg>
              <span className="language-label">{lang === 'ar' ? 'English' : 'عربي'}</span>
            </button>

            {languageMenuOpen && (
              <div className="language-menu">
                <button className={lang === 'ar' ? 'active' : ''} onClick={() => chooseLanguage('ar')}>
                  Arabic
                </button>
                <button className={lang === 'en' ? 'active' : ''} onClick={() => chooseLanguage('en')}>
                  English
                </button>
              </div>
            )}
          </div>

            {currentHeroItem && (
              <img
                key={currentHeroItem.id}
                className="hero-slide-image"
                src={currentHeroItem.backdrop || currentHeroItem.poster}
                alt={currentHeroItem.title}
              />
            )}

            <div className="hero-visual-overlay">
              <div className="netflix-hero-info">
                <strong className="netflix-hero-title">
                  {currentHeroItem?.title || "YOUR NEXT FAVORITE STORY"}
                </strong>

                <div className="netflix-hero-meta">
                  <div className="hero-rating">
                    <span className="hero-stars">★</span>
                    <span>{currentHeroItem?.rating || "0.0"}</span>
                  </div>
                  {currentHeroItem?.year && (
                    <span className="hero-year">{currentHeroItem.year}</span>
                  )}
                  {currentHeroItem?.genre && (
                    <span className="hero-genre">
                      {lang === 'en'
                        ? ({'أكشن': 'Action', 'غموض': 'Mystery', 'خيال علمي': 'Science Fiction'}[currentHeroItem.genre] || currentHeroItem.genre)
                        : currentHeroItem.genre}
                    </span>
                  )}
                </div>

                {currentHeroItem?.desc && (
                  <p className="netflix-hero-description">{currentHeroItem.desc}</p>
                )}
              </div>

              <div className="netflix-hero-actions">
                <button
                  type="button"
                  className="netflix-play-button"
                  onClick={() => currentHeroItem && openItem(currentHeroItem)}
                  disabled={!currentHeroItem}
                >
                  ▶ {lang === 'ar' ? 'مشاهدة الآن' : 'Play Now'}
                </button>

                <button
                  type="button"
                  className="netflix-info-button"
                  onClick={() => currentHeroItem && openItem(currentHeroItem)}
                  disabled={!currentHeroItem}
                >
                  ⓘ {lang === 'ar' ? 'معلومات العمل' : 'More Info'}
                </button>
              </div>
            </div>
          </div>
        </section>


        {query.trim() && searchConfirmed && !selected && (
          <section className="search-results-section section-wrap">
            <div className="section-head">
              <div>
                <span className="section-kicker">MOVIES<b>7U</b></span>
                <h2>{lang === 'ar' ? 'نتائج البحث' : 'Search Results'}</h2>
              </div>
              <span className="count-label">{visibleItems.length} {t.works}</span>
            </div>

            {busy && visibleItems.length === 0 && (
              <div className="import-notice">{t.loading}</div>
            )}

            {!busy && visibleItems.length === 0 && (
              <div className="empty-state">{notice || t.noResults}</div>
            )}

            <div className="movie-grid">
              {visibleItems.map(renderHomepageCard)}
            </div>

            <div className="section-head" style={{ marginTop: '28px' }}>
              <div>
                <span className="section-kicker">ANILIST</span>
                <h2>{lang === 'ar' ? 'نتائج المانجا' : 'Manga Results'}</h2>
              </div>
              <span className="count-label">{mainMangaResults.length}</span>
            </div>

            {mainMangaLoading && mainMangaResults.length === 0 && (
              <div className="import-notice">{t.loading}</div>
            )}
            {mainMangaError && <div className="import-notice">{mainMangaError}</div>}
            {!mainMangaLoading && !mainMangaResults.length && !mainMangaError && (
              <div className="empty-state">
                {lang === 'ar' ? 'لا توجد نتائج مانجا.' : 'No manga results.'}
              </div>
            )}

            <div className="manga-grid">
              {mainMangaResults.map(renderMangaCard)}
            </div>

            {page < totalPages && (
              <div className="search-load-more">
                <button
                  className="import-button"
                  onClick={loadMore}
                  disabled={busy}
                >
                  {busy ? t.loading : (lang === 'ar' ? 'تحميل المزيد' : 'Load More')}
                </button>
              </div>
            )}
          </section>
        )}

        {!query.trim() && !year && !country && !genre && (
          <div className="homepage-sections">

            {continueWatching.length > 0 && (
              <section className="library section-wrap homepage-section continue-watching-section">
                <div className="section-head homepage-section-head">
                  <h2>{lang === 'ar' ? 'متابعة المشاهدة' : 'Continue Watching'} <span className="section-emoji">▶</span></h2>
                  <div className="continue-header-actions">
                    <span className="count-label">{continueWatching.length}</span>
                    <button
                      type="button"
                      className="continue-clear-all"
                      title={lang === 'ar' ? 'مسح سجل المشاهدة بالكامل' : 'Clear all history'}
                      aria-label={lang === 'ar' ? 'مسح سجل المشاهدة بالكامل' : 'Clear all history'}
                      onClick={() => setContinueWatching([])}
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div className="movie-grid homepage-scroll">
                  {continueWatching.map(item => (
                    <div className="continue-watching-card" key={item.id}>
                      <button className="movie-card" onClick={() => resumeContinueWatching(item)}>
                        <div className="poster">
                          {item.poster && <img src={item.poster} alt={item.title} loading="lazy" />}
                          <div className="continue-progress-track">
                            <span style={{width: `${Math.max(0, Math.min(100, Number(item.progress) || 0))}%`}} />
                          </div>
                          <span className="poster-hover">▶ {lang === 'ar' ? 'متابعة' : 'Resume'}</span>
                        </div>
                        <span className="card-title">{item.title}</span>
                        <span className="card-subtitle">
                          {item.kind === 'مسلسل'
                            ? `S${item.season} • E${item.episode}`
                            : (lang === 'ar' ? 'فيلم' : 'Movie')}
                        </span>
                      </button>
                      <button className="continue-remove" onClick={() => removeContinueWatching(item.id)}>
                        {lang === 'ar' ? 'إزالة ✕' : 'Remove ✕'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}




            {homepageLoading && !homepageSections && (
              <div className="import-notice">{t.loading}</div>
            )}

            {homepageError && !homepageSections && (
              <div className="import-notice">{homepageError}</div>
            )}

            {activeHomepageSection === 'manga' && (
              <section id="homepage-section-manga" className="library section-wrap homepage-section">
                <div className="section-head homepage-section-head">
                  <div>
                    <h2>{lang === 'ar' ? 'المانجا' : 'Manga'} <span className="section-emoji">漫</span></h2>
                  </div>
                  <span className="count-label">{mangaItems.length}</span>
                </div>

                {mangaError && <div className="import-notice">{mangaError}</div>}
                {mangaLoading && mangaItems.length === 0 && (
                  <div className="import-notice">{t.loading}</div>
                )}
                {!mangaLoading && !mangaItems.length && !mangaError && (
                  <div className="empty-state">
                    {lang === 'ar' ? 'لا توجد أعمال مانجا.' : 'No manga found.'}
                  </div>
                )}

                <div className="manga-grid">
                  {mangaItems.map(renderMangaCard)}
                </div>

                {mangaHasNext && (
                  <div className="search-load-more">
                    <button
                      className="import-button"
                      onClick={() => setMangaPage(current => current + 1)}
                      disabled={mangaLoading}
                    >
                      {mangaLoading ? t.loading : (lang === 'ar' ? 'تحميل المزيد' : 'Load More')}
                    </button>
                  </div>
                )}
              </section>
            )}

            {homepageSections && homepageSectionConfig.filter(section => section.key !== 'manga').map(section => {


              const sectionItems = (homepageSections[section.key] || [])
                .filter(item => !adminHiddenIds.includes(String(item.id)))

              if (!sectionItems.length) return null

              return (
                <section id={`homepage-section-${section.key}`} className="library section-wrap homepage-section" key={section.key}>
                  <div className="section-head homepage-section-head">
                    <div>
                      <h2>{lang === 'ar' ? section.ar : section.en} <span className="section-emoji">{section.emoji}</span></h2>
                    </div>
                  </div>
                  <div className="movie-grid homepage-scroll">
                    {sectionItems.map(renderHomepageCard)}
                  </div>
                </section>
              )
            })}
          </div>
        )}


        <section id="categories" className="genre-directory section-wrap">
          <div className="section-head">
            <div>
              <span className="section-kicker">MOVIES<b>7U</b></span>
              <h2>{lang === 'ar' ? 'استكشف حسب التصنيف' : 'Explore by Genre'}</h2>
            </div>
          </div>



          <div className="genre-directory-grid">
            {(type === 'movie' ? genres : type === 'anime' ? animeGenres : tvGenres).map((item) => {
              const icons = {
                '': '✦', '28': '⚔️', '12': '🧭', '16': '🎨',
                '35': '😂', '80': '🔎', '99': '🎥', '18': '🎭',
                '10751': '👨‍👩‍👧', '14': '🐉', '27': '👻',
                '9648': '🕵️', '10749': '❤️', '878': '🚀',
                '53': '⚡', '10752': '🛡️', '37': '🤠',
                '36': '🏛️', '10402': '🎵', '10759': '🔥',
                '10762': '🧸', '10763': '📰', '10764': '📺',
                '10765': '🌌', '10766': '💔', '10767': '🎙️',
                '10768': '⚖️'
              }

              return (
                <button
                  type="button"
                  key={item[2] || 'all'}
                  className={`genre-directory-button ${genre === item[2] ? 'active' : ''}`}
                  data-genre={item[2] || "all"}
                  onClick={() => selectGenre(item[2])}
                >

                  <span className="genre-card-name">{lang === 'ar' ? item[0] : item[1]}</span>
                  <span className="genre-card-arrow">↗</span>
                </button>
              )
            })}
          </div>

          {genre && (
            <div className="genre-results">
              <div className="section-head">
                <h2>
                  {lang === 'ar'
                    ? (type === 'movie' ? genres : type === 'anime' ? animeGenres : tvGenres).find(item => item[2] === genre)?.[0]
                    : (type === 'movie' ? genres : type === 'anime' ? animeGenres : tvGenres).find(item => item[2] === genre)?.[1]}
                </h2>
                <span className="count-label">{items.length} {t.works}</span>
              </div>

              {busy && items.length === 0 ? (
                <div className="import-notice">{t.loading}</div>
              ) : items.length > 0 ? (
                <>
                  <div className="movie-grid">
                    {visibleItems.map(renderHomepageCard)}
                  </div>

                  {page < totalPages && (
                    <div className="search-load-more">
                      <button
                        className="import-button"
                        onClick={loadMore}
                        disabled={busy}
                      >
                        {busy ? t.loading : (lang === 'ar' ? 'تحميل المزيد' : 'Load More')}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="import-notice">
                  {notice || t.noResults}
                </div>
              )}
            </div>
          )}
        </section>
        </>}

        {isMangaRoute && (
          <section className="manga-page section-wrap">
            <div className="manga-page-heading">
              <div>
                <span className="section-kicker">MOVIES7U LIBRARY</span>
                <h1>{lang === 'ar' ? 'عالم المانغا' : 'Manga Library'}</h1>
                <p>
                  {lang === 'ar'
                    ? 'اكتشف أشهر سلاسل المانغا واستكشف عوالم جديدة'
                    : 'Discover popular manga series and explore new worlds'}
                </p>
              </div>
              <span className="manga-heading-icon">漫</span>
            </div>

            {!selectedManga && (
              <>
            <form
              className="manga-search"
              onSubmit={event => {
                event.preventDefault()
                setMangaPage(1)
                setMangaSearch(mangaSearchInput.trim())
                setMangaItems([])
              }}
            >
              <input
                value={mangaSearchInput}
                onChange={event => setMangaSearchInput(event.target.value)}
                placeholder={lang === 'ar' ? 'ابحث عن مانغا...' : 'Search manga...'}
                aria-label={lang === 'ar' ? 'ابحث عن مانغا' : 'Search manga'}
              />
              <button type="submit">
                {lang === 'ar' ? 'بحث' : 'Search'}
              </button>
            </form>

            {mangaError && <div className="import-notice">{mangaError}</div>}

            {!mangaLoading && !mangaItems.length && !mangaError && (
              <div className="empty-state">
                {lang === 'ar' ? 'لا توجد نتائج.' : 'No manga found.'}
              </div>
            )}

            <div className="manga-grid">
              {mangaItems.map(item => (
                <a
                  className="manga-card"
                  key={item.id}
                  href="#manga-details"
                  onClick={event => {
                    event.preventDefault()
                    openManga(item)
                  }}
                >
                  <div className="manga-cover">
                    {item.cover && (
                      <img src={item.cover} alt={item.title} loading="lazy" />
                    )}
                    <span className="manga-score">
                      ★ {item.score ? (item.score / 10).toFixed(1) : '—'}
                    </span>
                  </div>
                  <div className="manga-card-info">
                    <h3>{item.title}</h3>
                    <p>
                      {item.year || '—'}
                      {item.chapters ? ` · ${item.chapters} ${lang === 'ar' ? 'فصل' : 'chapters'}` : ''}
                    </p>
                    <div className="manga-tags">
                      {(item.genres || []).slice(0, 2).map(tag => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {mangaLoading && (
              <div className="import-notice">
                {lang === 'ar' ? 'جارٍ تحميل المانغا...' : 'Loading manga...'}
              </div>
            )}

            {mangaHasNext && !mangaLoading && (
              <div className="manga-load-more">
                <button
                  type="button"
                  onClick={() => setMangaPage(page => page + 1)}
                >
                  {lang === 'ar' ? 'تحميل المزيد' : 'Load More'}
                </button>
              </div>
            )}
              </>
            )}

            {selectedManga && (
              <div className="manga-details-view">
                {!selectedMangaChapter ? (
                  <>
                    <button className="manga-back-btn" onClick={closeMangaDetails}>
                      {lang === 'ar' ? '← العودة للمكتبة' : '← Back to library'}
                    </button>

                    <div className="manga-details-card">
                      {selectedManga.cover && (
                        <img className="manga-details-cover" src={selectedManga.cover} alt={selectedManga.title} />
                      )}
                      <div className="manga-details-info">
                        <h2>{selectedManga.title}</h2>
                        <p>{selectedManga.description || (lang === 'ar' ? 'لا يوجد وصف متاح.' : 'No description available.')}</p>
                        <div className="manga-tags">
                          {(selectedManga.genres || []).map(tag => <span key={tag}>{tag}</span>)}
                        </div>
                        <p>★ {selectedManga.score ? (selectedManga.score / 10).toFixed(1) : '—'} · {selectedManga.year || '—'}</p>
                      </div>
                    </div>

                    <div className="manga-chapters-heading">
                      <h2>{lang === 'ar' ? 'الفصول' : 'Chapters'}</h2>
                      <select value={mangaLanguage} onChange={event => {
                        setSelectedMangaChapter(null)
                        setMangaLanguage(event.target.value)
                      }}>
                        <option value="en">English</option>
                        <option value="ar">العربية</option>
                        <option value="fr">Français</option>
                      </select>
                    </div>

                    {mangaChapterLoading && <div className="import-notice">{lang === 'ar' ? 'جارٍ تحميل الفصول...' : 'Loading chapters...'}</div>}
                    {mangaChapterError && <div className="import-notice">{mangaChapterError}</div>}

                    <div className="manga-chapters-list">
                      {mangaChapters.map((chapter, index) => (
                        <div className="manga-chapter-item" key={chapter.id}>
                          <div>
                            <strong>{lang === 'ar' ? 'الفصل' : 'Chapter'} {chapter.chapter || index + 1}</strong>
                            {chapter.title && <p>{chapter.title}</p>}
                            {chapter.volume && <small>{lang === 'ar' ? 'المجلد' : 'Volume'} {chapter.volume}</small>}
                            {chapter.groups && chapter.groups.length > 0 && <small>{chapter.groups.join(', ')}</small>}
                          </div>
                          {chapter.externalUrl ? (
                            <a href={chapter.externalUrl} target="_blank" rel="noopener noreferrer">
                              {lang === 'ar' ? 'المصدر' : 'Source'}
                            </a>
                          ) : (
                            <button onClick={() => setSelectedMangaChapter(chapter)}>
                              {lang === 'ar' ? 'اقرأ' : 'Read'}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="manga-attribution">Chapter data and translations provided by MangaDex and its scanlation groups.</p>
                  </>
                ) : (
                  <div className="manga-reader">
                    <button className="manga-back-btn" onClick={() => {
                      setSelectedMangaChapter(null)
                      setMangaReaderPages([])
                      setMangaReaderError('')
                    }}>
                      {lang === 'ar' ? '← العودة للفصول' : '← Back to chapters'}
                    </button>
                    <h2>{lang === 'ar' ? 'الفصل' : 'Chapter'} {selectedMangaChapter.chapter}</h2>
                    {mangaReaderLoading && <div className="import-notice">{lang === 'ar' ? 'جارٍ تحميل الصفحات...' : 'Loading pages...'}</div>}
                    {mangaReaderError && <div className="import-notice">{mangaReaderError}</div>}
                    <div className="manga-reader-pages">
                      {mangaReaderPages.map((page, index) => (
                        <img key={index} src={page} alt={'Page ' + (index + 1)} loading={index < 3 ? 'eager' : 'lazy'} />
                      ))}
                    </div>
                    <div className="manga-reader-navigation">
                      <button disabled={mangaChapters.findIndex(ch => ch.id === selectedMangaChapter.id) <= 0} onClick={() => setSelectedMangaChapter(mangaChapters[mangaChapters.findIndex(ch => ch.id === selectedMangaChapter.id) - 1])}>
                        {lang === 'ar' ? 'الفصل السابق' : 'Previous chapter'}
                      </button>
                      <button disabled={mangaChapters.findIndex(ch => ch.id === selectedMangaChapter.id) >= mangaChapters.length - 1} onClick={() => setSelectedMangaChapter(mangaChapters[mangaChapters.findIndex(ch => ch.id === selectedMangaChapter.id) + 1])}>
                        {lang === 'ar' ? 'الفصل التالي' : 'Next chapter'}
                      </button>
                    </div>
                    <p className="manga-attribution">Images and translations provided by MangaDex and its scanlation groups.</p>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>




      </>}

      {isAccountRoute && (
        <main className="viewer-account-page" dir={rtl ? 'rtl' : 'ltr'}>
          <div className="viewer-account-container">
            <a className="viewer-account-brand" href="/" onClick={e => { e.preventDefault(); goHome() }}>
              MOVIES<b>7U</b>
            </a>

            {!viewerSession ? (
              <section className="viewer-auth-card">
                <h1>{accountMode === 'signup'
                  ? (lang === 'ar' ? 'إنشاء حساب جديد' : 'Create your account')
                  : (lang === 'ar' ? 'مرحباً بعودتك' : 'Welcome back')}</h1>

                <p>{lang === 'ar' ? 'سجّل الدخول واستمتع بتجربتك السينمائية.' : 'Sign in and enjoy your personal cinema experience.'}</p>

                <form onSubmit={accountMode === 'signup' ? viewerSignUp : viewerSignIn}>
                  <label>{lang === 'ar' ? 'البريد الإلكتروني' : 'Email address'}</label>
                  <input type="email" value={accountEmail} onChange={e => setAccountEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" required />

                  <label>{lang === 'ar' ? 'كلمة المرور' : 'Password'}</label>
                  <input type="password" value={accountPassword} onChange={e => setAccountPassword(e.target.value)} placeholder={lang === 'ar' ? 'كلمة المرور' : 'Password'} autoComplete={accountMode === 'signup' ? 'new-password' : 'current-password'} minLength={6} required />

                  {accountMessage && <p className="viewer-account-message">{accountMessage}</p>}

                  <button className="viewer-auth-submit" type="submit" disabled={accountBusy}>
                    {accountBusy ? (lang === 'ar' ? 'يرجى الانتظار...' : 'Please wait...') : accountMode === 'signup' ? (lang === 'ar' ? 'إنشاء الحساب' : 'Create account') : (lang === 'ar' ? 'تسجيل الدخول' : 'Sign in')}
                  </button>
                </form>

                <div className="viewer-auth-divider"><span>{lang === 'ar' ? 'أو' : 'OR'}</span></div>

                <button type="button" className="viewer-google-button" onClick={viewerGoogleSignIn} disabled={accountBusy}>
                  <b>G</b>
                  {lang === 'ar' ? 'المتابعة باستخدام Google' : 'Continue with Google'}
                </button>

                <p className="viewer-auth-switch">
                  {accountMode === 'signup' ? (lang === 'ar' ? 'لديك حساب بالفعل؟' : 'Already have an account?') : (lang === 'ar' ? 'ليس لديك حساب؟' : "Don't have an account?")}
                  <button type="button" onClick={() => { setAccountMode(accountMode === 'signup' ? 'login' : 'signup'); setAccountMessage('') }}>
                    {accountMode === 'signup' ? (lang === 'ar' ? 'تسجيل الدخول' : 'Sign in') : (lang === 'ar' ? 'إنشاء حساب' : 'Create account')}
                  </button>
                </p>
              </section>
            ) : !activeProfile ? (
              <section className="viewer-profile-section">
                <h1>{lang === 'ar' ? 'من يشاهد الآن؟' : "Who's watching?"}</h1>
                <p>{lang === 'ar' ? 'اختر ملفك الشخصي للمتابعة' : 'Choose a profile to continue'}</p>

                <div className="viewer-profiles-grid">
                  {[1, 2, 3, 4].map(number => {
                    const profile = viewerProfiles.find(item =>
                      item.profile_number === number &&
                      (number !== 4 || item.is_kids)
                    )

                    const isActive = profile && (
                      number === 1 ||
                      number === 4 ||
                      profile.name !== `Profile ${number}`
                    )

                    if (isActive) {
                      return (
                        <button
                          type="button"
                          className="viewer-profile-card"
                          key={profile.id}
                          onClick={() => handleProfileSelect(profile)}
                        >
                          <span className={`viewer-profile-avatar ${profile.is_kids ? 'kids' : ''}`}>
                            {profile.is_kids ? '🧸' : (String(profile.avatar || '').startsWith('/avatars/') ? <img className="viewer-avatar-image" src={profile.avatar} alt="" /> : (profile.avatar || '👤'))}
                          </span>
                          <strong>{profile.name}</strong>
                          {profile.is_kids && <small>KIDS</small>}
                        </button>
                      )
                    }

                    if (number === 2 || number === 3) {
                      return (
                        <button
                          type="button"
                          className="viewer-profile-card viewer-profile-add"
                          key={`add-profile-${number}`}
                          onClick={() => {
                            setCreatingProfileNumber(number)
                            setNewProfileName('')
                            setNewProfileAvatar('👤')
                            setNewProfileUsePin(false)
                            setCreateProfileMessage('')
                          }}
                          aria-label={lang === 'ar' ? 'إضافة ملف شخصي' : 'Add profile'}
                        >
                          <span className="viewer-profile-avatar add">
                            <span>+</span>
                          </span>
                          <strong>{lang === 'ar' ? 'إضافة ملف' : 'Add profile'}</strong>
                        </button>
                      )
                    }

                    return null
                  })}
                </div>

                {creatingProfileNumber && (
                  <div className="viewer-pin-overlay">
                    <form className="viewer-pin-card viewer-create-profile-card" onSubmit={createViewerProfile}>
                      <h2>{lang === 'ar' ? 'إنشاء ملف شخصي' : 'Create profile'}</h2>
                      <p>{lang === 'ar' ? `اختر اسماً وصورة للملف ${creatingProfileNumber}` : `Choose a name and avatar for profile ${creatingProfileNumber}`}</p>

                      <div className="viewer-avatar-choices">
                        {Array.from({ length: 30 }, (_, index) => {
                          const number = index + 1
                          const extension = number <= 14 ? 'png' : 'jpg'
                          const fileNumber = number <= 14 ? number : number + 2
                          return `/avatars/avatar-${String(fileNumber).padStart(2, '0')}.${extension}`
                        }).map(avatar => (
                          <button
                            type="button"
                            key={avatar}
                            className={newProfileAvatar === avatar ? 'selected' : ''}
                            onClick={() => setNewProfileAvatar(avatar)}
                          >
                            <img src={avatar} alt="" loading="lazy" />
                          </button>
                        ))}
                      </div>

                      <input
                        type="text"
                        maxLength={30}
                        value={newProfileName}
                        onChange={event => setNewProfileName(event.target.value)}
                        placeholder={lang === 'ar' ? 'اسم الملف الشخصي' : 'Profile name'}
                        required
                      />

                      <label className="viewer-pin-option">
                        <input
                          type="checkbox"
                          checked={newProfileUsePin}
                          onChange={event => setNewProfileUsePin(event.target.checked)}
                        />
                        {lang === 'ar'
                          ? 'حماية هذا الملف برمز PIN من 4 أرقام'
                          : 'Protect this profile with a 4-digit PIN'}
                      </label>

                      {createProfileMessage && (
                        <p className="viewer-account-message">{createProfileMessage}</p>
                      )}

                      <button className="viewer-auth-submit" type="submit" disabled={createProfileBusy}>
                        {createProfileBusy
                          ? (lang === 'ar' ? 'جارٍ الحفظ...' : 'Saving...')
                          : (lang === 'ar' ? 'حفظ ومتابعة' : 'Save and continue')}
                      </button>

                      <button
                        className="viewer-account-logout"
                        type="button"
                        disabled={createProfileBusy}
                        onClick={() => setCreatingProfileNumber(null)}
                      >
                        {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                      </button>
                    </form>
                  </div>
                )}

                {pendingPinProfile && (
                  <div className="viewer-pin-overlay">
                    <form className="viewer-pin-card" onSubmit={submitProfilePin}>
                      <span className="viewer-profile-avatar large">
                        {String(pendingPinProfile.avatar || '').startsWith('/avatars/') ? <img className="viewer-avatar-image" src={pendingPinProfile.avatar} alt="" /> : (pendingPinProfile.avatar || '🔒')}
                      </span>
                      <h2>{profilePinMode === 'setup'
                        ? (lang === 'ar' ? 'إنشاء رمز حماية' : 'Create a security PIN')
                        : (lang === 'ar' ? 'أدخل رمز الحماية' : 'Enter your PIN')}</h2>
                      <p>{profilePinMode === 'setup'
                        ? (lang === 'ar' ? `أنشئ رمزاً من 4 أرقام لحماية ${pendingPinProfile.name}` : `Create a 4-digit PIN for ${pendingPinProfile.name}`)
                        : (lang === 'ar' ? `أدخل رمز ${pendingPinProfile.name} للمتابعة` : `Enter the PIN for ${pendingPinProfile.name}`)}</p>

                      <input
                        type="password"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={4}
                        pattern="[0-9]{4}"
                        value={profilePin}
                        onChange={e => setProfilePin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="••••"
                        aria-label={lang === 'ar' ? 'رمز الحماية' : 'Security PIN'}
                        required
                      />

                      {profilePinMode === 'setup' && (
                        <input
                          type="password"
                          inputMode="numeric"
                          autoComplete="off"
                          maxLength={4}
                          pattern="[0-9]{4}"
                          value={profilePinConfirm}
                          onChange={e => setProfilePinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder={lang === 'ar' ? 'تأكيد الرمز' : 'Confirm PIN'}
                          aria-label={lang === 'ar' ? 'تأكيد الرمز' : 'Confirm PIN'}
                          required
                        />
                      )}

                      {profilePinMessage && <p className="viewer-account-message">{profilePinMessage}</p>}

                      <button className="viewer-auth-submit" type="submit" disabled={profilePinBusy}>
                        {profilePinBusy
                          ? (lang === 'ar' ? 'يرجى الانتظار...' : 'Please wait...')
                          : (lang === 'ar' ? 'متابعة' : 'Continue')}
                      </button>
                      <button className="viewer-account-logout" type="button" disabled={profilePinBusy} onClick={() => {
                        setPendingPinProfile(null)
                        setProfilePin('')
                        setProfilePinConfirm('')
                        setProfilePinMessage('')
                      }}>
                        {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                      </button>
                    </form>
                  </div>
                )}

                {viewerProfiles.length === 0 && <p className="viewer-account-message">{accountMessage || (lang === 'ar' ? 'لم يتم العثور على الملفات الشخصية. حاول تحديث الصفحة.' : 'No profiles found. Try refreshing the page.')}</p>}

                <button className="viewer-account-logout" type="button" onClick={viewerSignOut}>
                  {lang === 'ar' ? 'تسجيل الخروج' : 'Sign out'}
                </button>
              </section>
            ) : (
              <section className="viewer-profile-section">
                <span className={`viewer-profile-avatar large ${activeProfile.is_kids ? 'kids' : ''}`}>
                  {activeProfile.is_kids ? '🧸' : (String(activeProfile.avatar || '').startsWith('/avatars/') ? <img className="viewer-avatar-image" src={activeProfile.avatar} alt="" /> : (activeProfile.avatar || '👤'))}
                </span>
                <h1>{activeProfile.name}</h1>
                <p>{lang === 'ar' ? 'تم اختيار ملفك الشخصي بنجاح.' : 'Your profile is ready.'}</p>

                <div className="profile-management-actions">
                  <button className="profile-management-btn" type="button" onClick={openProfileEdit}>
                    <span className="profile-management-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M12 20H5a2 2 0 0 1-2-2v-1a7 7 0 0 1 14 0v1" />
                        <circle cx="10" cy="7" r="4" />
                        <path d="m16 15 4-4 2 2-4 4-3 1 1-3Z" />
                      </svg>
                    </span>
                    {lang === 'ar' ? 'تغيير الاسم والصورة' : 'Edit name & picture'}
                  </button>

                  {!activeProfile.is_kids && (
                    <>
                      <button className="profile-management-btn" type="button" onClick={() => openProfilePinSettings('change')}>
                        <span className="profile-management-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none">
                            <rect x="4" y="10" width="16" height="11" rx="2" />
                            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                            <path d="M12 14v3" />
                          </svg>
                        </span>
                        {lang === 'ar' ? 'تغيير الرمز السري' : 'Change PIN'}
                      </button>
                      <button className="profile-management-btn danger" type="button" onClick={() => openProfilePinSettings('remove')}>
                        <span className="profile-management-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none">
                            <path d="M9 3h6m-11 4h16" />
                            <path d="m19 7-1 13H6L5 7" />
                            <path d="m10 11 4 4m0-4-4 4" />
                          </svg>
                        </span>
                        {lang === 'ar' ? 'حذف الرمز السري' : 'Remove PIN'}
                      </button>
                    </>
                  )}
                </div>

                {profileEditOpen && (
                  <div className="viewer-pin-overlay">
                    <form className="viewer-pin-card profile-edit-card" onSubmit={saveProfileDetails}>
                      <button
                        type="button"
                        className="profile-edit-close"
                        aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                        disabled={profileEditBusy}
                        onClick={() => {
                          setProfileEditOpen(false)
                          setProfileEditMessage('')
                          goHome()
                        }}
                      >
                        ×
                      </button>
                      <h2>{lang === 'ar' ? 'تعديل الملف الشخصي' : 'Edit profile'}</h2>
                      <p>{lang === 'ar' ? 'اختر صورة جديدة واكتب اسم الملف.' : 'Choose an avatar and enter a profile name.'}</p>

                      <div className="viewer-avatar-choices profile-edit-avatars">
                        {Array.from({ length: 30 }, (_, index) => {
                          const number = index + 1
                          const extension = number <= 14 ? 'png' : 'jpg'
                          const fileNumber = number <= 14 ? number : number + 2
                          return `/avatars/avatar-${String(fileNumber).padStart(2, '0')}.${extension}`
                        }).map(avatar => (
                          <button
                            type="button"
                            key={avatar}
                            className={profileEditAvatar === avatar ? 'selected' : ''}
                            onClick={() => setProfileEditAvatar(avatar)}
                          >
                            <img src={avatar} alt="" loading="lazy" />
                          </button>
                        ))}
                      </div>

                      <input
                        type="text"
                        maxLength={30}
                        value={profileEditName}
                        onChange={e => setProfileEditName(e.target.value)}
                        placeholder={lang === 'ar' ? 'اسم الملف الشخصي' : 'Profile name'}
                        required
                      />

                      {profileEditMessage && <p className="viewer-account-message">{profileEditMessage}</p>}

                      <button className="viewer-auth-submit" type="submit" disabled={profileEditBusy}>
                        {profileEditBusy
                          ? (lang === 'ar' ? 'يرجى الانتظار...' : 'Please wait...')
                          : (lang === 'ar' ? 'حفظ التغييرات' : 'Save changes')}
                      </button>

                      <button className="viewer-account-logout" type="button" disabled={profileEditBusy} onClick={() => setProfileEditOpen(false)}>
                        {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                      </button>
                    </form>
                  </div>
                )}

                {profilePinSettingsOpen && !activeProfile.is_kids && (
                  <div className="viewer-pin-overlay">
                    <form className="viewer-pin-card" onSubmit={saveProfilePinSettings}>
                      <h2>
                        {profilePinSettingsMode === 'remove'
                          ? (lang === 'ar' ? 'حذف الرمز السري' : 'Remove PIN')
                          : (lang === 'ar' ? 'تغيير الرمز السري' : 'Change PIN')}
                      </h2>
                      <p>
                        {profilePinSettingsMode === 'remove'
                          ? (profilePinHasPin
                              ? (lang === 'ar' ? 'أدخل الرمز الحالي لتأكيد إزالة الحماية.' : 'Enter your current PIN to remove protection.')
                              : (lang === 'ar' ? 'هذا الملف غير محمي حالياً برمز PIN.' : 'This profile is not currently protected by a PIN.'))
                          : (profilePinHasPin
                              ? (lang === 'ar' ? 'أدخل الرمز الحالي ثم اختر رمزاً جديداً.' : 'Enter your current PIN, then choose a new one.')
                              : (lang === 'ar' ? 'اختر رمز PIN من 4 أرقام لحماية هذا الملف.' : 'Choose a 4-digit PIN to protect this profile.'))}
                      </p>

                      {profilePinHasPin && (
                        <input
                          type="password"
                          inputMode="numeric"
                          autoComplete="off"
                          maxLength={4}
                          value={settingsCurrentPin}
                          onChange={e => setSettingsCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder={lang === 'ar' ? 'رمز PIN الحالي' : 'Current PIN'}
                          required
                        />
                      )}

                      {profilePinSettingsMode !== 'remove' && (
                        <>
                          <input
                            type="password"
                            inputMode="numeric"
                            autoComplete="new-password"
                            maxLength={4}
                            value={settingsNewPin}
                            onChange={e => setSettingsNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            placeholder={lang === 'ar' ? 'رمز PIN الجديد' : 'New PIN'}
                            required
                          />

                          <input
                            type="password"
                            inputMode="numeric"
                            autoComplete="new-password"
                            maxLength={4}
                            value={settingsConfirmPin}
                            onChange={e => setSettingsConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            placeholder={lang === 'ar' ? 'تأكيد الرمز الجديد' : 'Confirm new PIN'}
                            required
                          />
                        </>
                      )}

                      {profilePinMessage && (
                        <p className="viewer-account-message">{profilePinMessage}</p>
                      )}

                      <button
                        className="viewer-auth-submit"
                        type="submit"
                        disabled={profilePinBusy || (profilePinSettingsMode === 'remove' && !profilePinHasPin)}
                      >
                        {profilePinBusy
                          ? (lang === 'ar' ? 'يرجى الانتظار...' : 'Please wait...')
                          : (profilePinSettingsMode === 'remove'
                              ? (lang === 'ar' ? 'تأكيد إزالة PIN' : 'Confirm PIN removal')
                              : (lang === 'ar' ? 'حفظ الرمز الجديد' : 'Save new PIN'))}
                      </button>

                      <button
                        className="viewer-account-logout"
                        type="button"
                        disabled={profilePinBusy}
                        onClick={() => {
                          setProfilePinSettingsOpen(false)
                          setProfilePinMessage('')
                          setSettingsCurrentPin('')
                          setSettingsNewPin('')
                          setSettingsConfirmPin('')
                        }}
                      >
                        {lang === 'ar' ? 'إغلاق' : 'Close'}
                      </button>
                    </form>
                  </div>
                )}

                <button className="viewer-auth-submit" type="button" onClick={() => {
                  setProfileStorageId('')
                  setActiveProfile(null)
                  setProfileUnlock(null)
                  setPendingPinProfile(null)
                  setProfilePin('')
                  setProfilePinConfirm('')
                  setProfilePinMessage('')
                  localStorage.removeItem('movies7u-active-profile-' + viewerSession.user.id)
                }}>
                  {lang === 'ar' ? 'تغيير الملف الشخصي' : 'Switch profile'}
                </button>
                <button className="viewer-account-logout" type="button" onClick={viewerSignOut}>
                  {lang === 'ar' ? 'تسجيل الخروج' : 'Sign out'}
                </button>
              </section>
            )}
          </div>
        </main>
      )}

      {(
        <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
  <button type="button" className={`mobile-nav-item ${activeNav === 'home' ? 'selected' : ''}`} onClick={() => { goHome(); setActiveHomepageSection('popular') }}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9v11h13V9M9 20v-7h6v7"/></svg>
    <span>{lang === 'ar' ? 'الرئيسية' : 'Home'}</span>
  </button>

  <button type="button" className={`mobile-nav-item ${activeNav === 'movie' ? 'selected' : ''}`} onClick={() => navigateToCatalog('movie')}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 9 5 3-5 3zM7 4v3m5-3v3m5-3v3M7 17v3m5-3v3m5-3v3"/></svg>
    <span>{lang === 'ar' ? 'الأفلام' : 'Movies'}</span>
  </button>

  <button type="button" className={`mobile-nav-item ${activeNav === 'tv' ? 'selected' : ''}`} onClick={() => navigateToCatalog('tv')}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m8 2 4 3 4-3M8 22h8M10 10l5 2-5 2z"/></svg>
    <span>{lang === 'ar' ? 'المسلسلات' : 'TV Shows'}</span>
  </button>

  <button type="button" className={`mobile-nav-item ${activeNav === 'anime' ? 'selected' : ''}`} onClick={() => navigateToCatalog('anime')}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.7 6.3L21 11l-6.3 2.7L12 20l-2.7-6.3L3 11l6.3-2.7z"/><path d="m19 16 1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/></svg>
    <span>{lang === 'ar' ? 'الأنمي' : 'Anime'}</span>
  </button>

  <button type="button" className={`mobile-nav-item ${activeNav === 'account' ? 'selected' : ''}`} onClick={openAccountRoute}>
    {activeProfile ? (
      <span className={`mobile-nav-profile-avatar ${activeProfile.is_kids ? 'kids' : ''}`}>
        {activeProfile.is_kids ? '🧸' : (String(activeProfile.avatar || '').startsWith('/avatars/') ? <img className="viewer-avatar-image" src={activeProfile.avatar} alt="" /> : (activeProfile.avatar || '👤'))}
      </span>
    ) : (
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><circle cx="12" cy="12" r="10"/></svg>
    )}
    <span>{activeProfile
      ? (activeProfile.is_kids ? 'Kids' : `Profile ${activeProfile.profile_number}`)
      : (lang === 'ar' ? 'حسابي' : 'My Account')
    }</span>
  </button>
</nav>
      )}

      {isDetailRoute && selected && (
        <div className="detail-page" dir={rtl ? "rtl" : "ltr"}>
          <div className="detail-modal">
            <div
              className="detail-cinematic-backdrop"
              style={{backgroundImage: `url("${selected.backdrop || selected.poster || ''}")`}}
              aria-hidden="true"
            />
            <div className="detail-hero-visual">
              <div className="movies7u-hero-brand">
                <a href="/" onClick={event => { event.preventDefault(); goHome() }} aria-label="MOVIES7U">
                  <span className="movies7u-hero-brand-name">MOVIES<b>7U</b></span>
                  <span className="movies7u-hero-brand-tagline">YOUR CINEMA SPACE</span>
                </a>
              </div>

              <div className="movies7u-hero-search">
                <button
                  type="button"
                  className="movies7u-search-toggle"
                  onClick={() => setSearchOpen(open => !open)}
                  aria-label={lang === 'ar' ? 'بحث' : 'Search'}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="10.8" cy="10.8" r="6.8"/>
                    <path d="m16 16 5 5"/>
                  </svg>
                </button>

                {searchOpen && (
                  <input
                    className="movies7u-hero-search-input"
                    type="search"
                    autoFocus
                    value={query}
                    onChange={e => {
                      setQuery(e.target.value)
                      setSearchConfirmed(Boolean(e.target.value.trim()))
                    }}
                    placeholder={lang === 'ar' ? 'ابحث عن فيلم أو مسلسل...' : 'Search movies or series...'}
                  />
                )}

                {searchOpen && (
                  <button
                    type="button"
                    className="movies7u-search-close"
                    onClick={() => {
                      setSearchOpen(false)
                      setQuery('')
                      setSearchConfirmed(false)
                    }}
                    aria-label="Close search"
                  >×</button>
                )}

                {searchOpen && query.trim() && searchConfirmed && visibleItems.length > 0 && (
                  <div className="movies7u-search-suggestions">
                    {visibleItems.slice(0, 6).map(item => (
                      <button
                        type="button"
                        className="movies7u-search-suggestion"
                        key={item.id}
                        onClick={() => {
                          openItem(item)
                          setSearchOpen(false)
                          setSearchConfirmed(false)
                        }}
                      >
                        {item.poster && <img src={item.poster} alt=""/>}
                        <span className="suggestion-info">
                          <strong>{item.title}</strong>
                          <small>{item.year || '—'} · {item.kind || ''}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="language-picker">
                <button
                  className="filter language-toggle"
                  onClick={() => setLanguageMenuOpen(open => !open)}
                  title={lang === 'ar' ? 'اختيار اللغة' : 'Choose language'}
                  aria-label={lang === 'ar' ? 'اختيار اللغة' : 'Choose language'}
                  aria-expanded={languageMenuOpen}
                >
                  <svg className="language-globe" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="9"/>
                    <path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3Z"/>
                  </svg>
                  <span className="language-label">{lang === 'ar' ? 'English' : 'عربي'}</span>
                </button>

                {languageMenuOpen && (
                  <div className="language-menu">
                    <button className={lang === 'ar' ? 'active' : ''} onClick={() => chooseLanguage('ar')}>Arabic</button>
                    <button className={lang === 'en' ? 'active' : ''} onClick={() => chooseLanguage('en')}>English</button>
                  </div>
                )}
              </div>
            </div>

            <button className="close-modal" onClick={goHome}>×</button>
            {selected.poster && <img className="modal-poster" src={selected.poster} alt={selected.title} />}
            <div className="modal-info">

              <h2>{selected.title}</h2>
              <p>{selected.desc || t.noDesc}</p>

              <div className="detail-primary-actions">
                <button
                  type="button"
                  className="detail-play-now"
                  onClick={() => setShowServerPicker(true)}
                >
                  ▶ {lang === 'ar' ? 'شاهد الآن' : 'PLAY NOW'}
                </button>

                <button
                  type="button"
                  className="detail-watchlist-button"
                  onClick={() => {
                    const exists = watchlist.some(item => String(item.id) === String(selected.id))
                    const next = exists
                      ? watchlist.filter(item => String(item.id) !== String(selected.id))
                      : [...watchlist, selected]
                    setWatchlist(next)

                  }}
                >
                  {watchlist.some(item => String(item.id) === String(selected.id))
                    ? '✓ ' + (lang === 'ar' ? 'أُضيف إلى قائمتي' : 'ADDED TO WATCHLIST')
                    : '+ ' + (lang === 'ar' ? 'أضف إلى قائمتي' : 'ADD TO WATCHLIST')}
                </button>
              </div>

              {showServerPicker && (
                <div className="movies7u-server-picker">
                  <h3>{lang === 'ar' ? 'اختر سيرفر المشاهدة' : 'CHOOSE YOUR SERVER'}</h3>
                  <div className="movies7u-server-picker-buttons">
                    <button type="button" onClick={() => {
                      setSelectedPlayer('binge')
                      setShowServerPicker(false)
                      openWatchPage()
                    }}>SERVER 1</button>

                    <button type="button" onClick={() => {
                      setSelectedPlayer('vidrift')
                      setShowServerPicker(false)
                      openWatchPage()
                    }}>SERVER 2</button>

                    <button type="button" onClick={() => {
                      setSelectedPlayer('embedheaven')
                      setShowServerPicker(false)
                      openWatchPage()
                    }}>SERVER 5</button>
                  </div>
                  <p>
                    {lang === 'ar'
                      ? 'لأفضل تجربة ترجمة عربية جرّب السيرفر 2 أو 5.'
                      : 'For Arabic subtitles, try Server 2 or Server 5.'}
                  </p>
                </div>
              )}

              {selected.trailer?.key && (
                <section className="detail-trailer-section">
                  <h3>{lang === 'ar' ? 'الإعلان الرسمي' : 'Official Trailer'}</h3>
                  <div className="detail-trailer-frame">
                    <iframe
                      key={selected.trailer.key}
                      src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(selected.trailer.key)}?rel=0`}
                      title="MOVIES7U Official Trailer"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                </section>
              )}
              <div className="modal-meta">
                {selected.year} <i>•</i> {lang === 'ar' ? selected.kind : (selected.kind === 'مسلسل' ? 'TV Show' : 'Movie')}
                <i>•</i> ★ {selected.rating}
              </div>
              <small>{t.credit}</small>

              {selected.tvmaze && (
                <div style={{
                  display:'flex',
                  gap:12,
                  flexWrap:'wrap',
                  alignItems:'center',
                  marginTop:10,
                  fontSize:13,
                  color:'#bbb'
                }}>
                  {selected.tvmaze.rating > 0 && (
                    <span>
                      TVmaze ★ {selected.tvmaze.rating.toFixed(1)}
                    </span>
                  )}
                  {selected.tvmaze.status && (
                    <span>
                      {lang === 'ar' ? 'الحالة: ' : 'Status: '}
                      {selected.tvmaze.status}
                    </span>
                  )}
                  {selected.tvmaze.url && (
                    <a
                      href={selected.tvmaze.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{color:'#e50914'}}
                    >
                      {lang === 'ar' ? 'مصدر البيانات: TVmaze' : 'Data source: TVmaze'}
                    </a>
                  )}
                </div>
              )}


            </div>




              {selected.cast?.length > 0 && (
                <section className="detail-extra-section">
                  <h3>{lang === 'ar' ? 'طاقم التمثيل' : 'Cast'}</h3>
                  <div className="detail-people-grid detail-horizontal-strip">
                    {selected.cast.map(person => (
                      <div className="detail-person-card" key={person.id}>
                        {person.profile
                          ? <img src={person.profile} alt={person.name} loading="lazy" />
                          : <div className="detail-person-placeholder">{(person.name || '?').slice(0, 1)}</div>}
                        <strong>{person.name}</strong>
                        {person.character && <span>{person.character}</span>}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {selected.directors?.length > 0 && (
                <section className="detail-extra-section">
                  <h3>{lang === 'ar' ? 'المخرجون' : 'Directors'}</h3>
                  <div className="detail-people-grid detail-horizontal-strip">
                    {selected.directors.map(person => (
                      <div className="detail-person-card" key={person.id}>
                        {person.profile
                          ? <img src={person.profile} alt={person.name} loading="lazy" />
                          : <div className="detail-person-placeholder">{(person.name || '?').slice(0, 1)}</div>}
                        <strong>{person.name}</strong>
                        <span>{lang === 'ar' ? 'المخرج' : 'Director'}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}


</div>
<footer className="footer">
        <a className="brand footer-brand" href="#home" aria-label="MOVIES7U">
          <svg className="brand-logo" viewBox="0 0 100 70" role="img" aria-label="MOVIES7U logo">
            <defs>
              <linearGradient id="footerBrandRed" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff5265"/>
                <stop offset="100%" stopColor="#d90020"/>
              </linearGradient>
            </defs>
            <path d="M18 8 Q18 2 26 6 L72 31 Q80 36 72 41 L26 65 Q18 69 18 60 Z" fill="url(#footerBrandRed)"/>
            <path d="M5 43 C20 18 65 13 91 27 L83 39 C58 28 29 35 14 55 Z" fill="none" stroke="#ff263f" strokeWidth="8" strokeLinecap="round"/>
            <path d="M5 43 C20 18 65 13 91 27" fill="none" stroke="#151515" strokeWidth="2.5" strokeDasharray="5 5"/>
            <path d="M14 55 C29 35 58 28 83 39" fill="none" stroke="#151515" strokeWidth="2.5" strokeDasharray="5 5"/>
          </svg>
          <span className="brand-name">MOVIES<b>7U</b></span>
        </a>
        <p>{t.footer}</p>
        <small>© 2026 MOVIES7U — Use content you own or are licensed to distribute.</small>
        <div className="tmdb-credit">This product uses the TMDB API but is not endorsed or certified by TMDB.</div>
        <div className="movies7u-socials">
          <a
            href="https://www.instagram.com/movies7u_off/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MOVIES7U on Instagram"
            title="Instagram"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
  <defs>
    <linearGradient id="instagram-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFDC80"/>
      <stop offset="35%" stop-color="#F77737"/>
      <stop offset="65%" stop-color="#E1306C"/>
      <stop offset="100%" stop-color="#833AB4"/>
    </linearGradient>
  </defs>
  <rect x="3" y="3" width="18" height="18" rx="5"
    fill="none" stroke="url(#instagram-gradient)" stroke-width="2"/>
  <circle cx="12" cy="12" r="4"
    fill="none" stroke="url(#instagram-gradient)" stroke-width="2"/>
  <circle cx="17.5" cy="6.5" r="1.3" fill="#E1306C"/>
</svg>
          </a>
          <a
            className="facebook-link"
            href="https://www.facebook.com/share/1EPHHGWX7o/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MOVIES7U on Facebook"
            title="Facebook"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M24 12a12 12 0 1 0-13.875 11.85v-8.386H7.078V12h3.047V9.356c0-3.007 1.792-4.669 4.533-4.669 1.313 0 2.686.235 2.686.235v2.953h-1.513c-1.49 0-1.956.925-1.956 1.874V12h3.328l-.532 3.464h-2.796v8.386A12.002 12.002 0 0 0 24 12z"/>
            </svg>
          </a>

          <a
            className="x-link"
            href="https://x.com/movies7u"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MOVIES7U on X"
            title="X"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M18.901 1.153h3.68l-8.04 9.19L24 22.847h-7.406l-5.8-7.584-6.78 7.584H.33l8.6-9.83L0 1.153h7.594l5.243 6.932zm-1.293 19.49h2.039L6.486 3.24H4.298z"/>
            </svg>
          </a>
        </div>
      </footer>
          </div>
        )}

      {(isWatchRoute || showInlinePlayer) && selected && (
        <main className={`watch-page ${showInlinePlayer ? 'inline-player-overlay' : ''}`} dir={rtl ? 'rtl' : 'ltr'}>

          <div className="watch-hero-visual">
            <div className="movies7u-hero-brand">
              <a href="/" onClick={event => { event.preventDefault(); goHome() }} aria-label="MOVIES7U">
                <span className="movies7u-hero-brand-name">MOVIES<b>7U</b></span>
                <span className="movies7u-hero-brand-tagline">YOUR CINEMA SPACE</span>
              </a>
            </div>

            <div className="movies7u-hero-search">
              <button
                type="button"
                className="movies7u-search-toggle"
                onClick={() => setSearchOpen(open => !open)}
                aria-label={lang === 'ar' ? 'بحث' : 'Search'}
                title={lang === 'ar' ? 'بحث' : 'Search'}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 5 5" />
                </svg>
              </button>

              {searchOpen && (
                <input
                  className="movies7u-hero-search-input"
                  type="search"
                  autoFocus
                  value={query}
                  onChange={e => {
                    setQuery(e.target.value)
                    setSearchConfirmed(Boolean(e.target.value.trim()))
                  }}
                  placeholder={lang === 'ar' ? 'ابحث عن فيلم أو مسلسل...' : 'Search movies or series...'}
                  aria-label={lang === 'ar' ? 'البحث' : 'Search'}
                />
              )}

              {searchOpen && (
                <button
                  type="button"
                  className="movies7u-search-close"
                  onClick={() => {
                    setSearchOpen(false)
                    setQuery('')
                    setSearchConfirmed(false)
                  }}
                  aria-label="Close search"
                >×</button>
              )}

              {searchOpen && query.trim() && searchConfirmed && visibleItems.length > 0 && (
                <div className="movies7u-search-suggestions">
                  {visibleItems.slice(0, 6).map(item => (
                    <button
                      type="button"
                      className="movies7u-search-suggestion"
                      key={item.id}
                      onClick={() => {
                        openItem(item)
                        setSearchOpen(false)
                        setSearchConfirmed(false)
                      }}
                    >
                      {item.poster && <img src={item.poster} alt="" />}
                      <span className="suggestion-info">
                        <strong>{item.title}</strong>
                        <small>{item.year || '—'} · {item.kind || ''}</small>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="language-picker">
              <button
                className="filter language-toggle"
                onClick={() => setLanguageMenuOpen(open => !open)}
                title={lang === "ar" ? "اختيار اللغة" : "Choose language"}
                aria-label={lang === "ar" ? "اختيار اللغة" : "Choose language"}
                aria-expanded={languageMenuOpen}
              >
                <svg className="language-globe" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3Z" />
                </svg>
                <span className="language-label">{lang === 'ar' ? 'English' : 'عربي'}</span>
              </button>

              {languageMenuOpen && (
                <div className="language-menu">
                  <button className={lang === 'ar' ? 'active' : ''} onClick={() => chooseLanguage('ar')}>
                    Arabic
                  </button>
                  <button className={lang === 'en' ? 'active' : ''} onClick={() => chooseLanguage('en')}>
                    English
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="watch-page-content">
            <section className="detail-watch-section">
            {showInlinePlayer && (
              <button
                type="button"
                className="inline-player-close"
                onClick={() => {
                  setShowInlinePlayer(false)
                  if (Capacitor.isNativePlatform()) {
                    Immersive.exit().catch(() => {})
                  }
                  ScreenOrientation.unlock().catch(() => {})
                  try {
                    if (document.fullscreenElement) {
                      document.exitFullscreen?.().catch?.(() => {})
                    }
                  } catch {}
                }}
                aria-label={lang === 'ar' ? 'العودة إلى التفاصيل' : 'Back to details'}
              >×</button>
            )}


                {String(selected.id).startsWith('tv-') && (
                  <div className="detail-season-controls" style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:12}}>
                    <label style={{color:'#ddd'}}>
                      {lang === 'ar' ? 'الموسم' : 'Season'}
                      <select
                        value={selectedSeason}
                        onChange={e => {
                          setSelectedSeason(Number(e.target.value))
                          setSelectedEpisode(1)
                        }}
                        style={{display:'block',padding:10,marginTop:5}}
                      >
                        {seasons.map(item => (
                          <option key={item.season_number} value={item.season_number}>
                            {item.name || ('Season ' + item.season_number)}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label style={{color:'#ddd'}}>
                      {lang === 'ar' ? 'الحلقة' : 'Episode'}
                      <select
                        value={selectedEpisode}
                        onChange={e => setSelectedEpisode(Number(e.target.value))}
                        style={{display:'block',padding:10,marginTop:5}}
                      >
                        {Array.from({
                          length: Math.max(
                            1,
                            seasons.find(item => item.season_number === selectedSeason)?.episode_count || 1
                          )
                        }, (_, index) => index + 1).map(number => {
                          const isFiller = fillerEpisodes.some(item =>
                            Number(item.season) === Number(selectedSeason) &&
                            Number(item.episode) === number
                          )

                          return (
                            <option
                              key={number}
                              value={number}
                              style={isFiller ? {
                                color: '#ef4054',
                                fontWeight: 'bold'
                              } : undefined}
                            >
                              {lang === 'ar' ? 'الحلقة ' : 'Episode '}{number}
                              {isFiller ? ' · FILLER' : ''}
                            </option>
                          )
                        })}
                      </select>
                    </label>
                  </div>
                )}

                <div
                className={`detail-player-frame ${selectedPlayer === 'native' ? 'native-player-active' : ''}`}
                ref={playerFrameFullscreenRef}
              >
                {selectedPlayer === 'native' ? (
                  <Movies7uNativePlayer lang={lang} />
                ) : selectedPlayer === 'trailer' ? (
                  selected.trailer?.key ? (
                    <iframe
                      key={selected.trailer.key}
                      src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(selected.trailer.key)}?autoplay=1&rel=0`}
                      title="MOVIES7U Trailer"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      style={{
                        width: '100%',
                        height: '100%',
                        minHeight: 0,
                        border: 0,
                        position: 'absolute',
                        inset: 0,
                        background: '#000',
                        display: 'block'
                      }}
                    />
                  ) : (
                    <div style={{color:'#aaa',display:'grid',placeItems:'center',height:'100%',padding:20}}>
                      {lang === 'ar' ? 'لا يتوفر إعلان لهذا العمل' : 'No trailer available'}
                    </div>
                  )
                ) : selectedPlayer === 'vidrift' ? (
                  vidRiftUrl ? (
                    <iframe
                      key={vidRiftUrl}
                      src={vidRiftUrl}
                      title="MOVIES7U VidRift Player"
                      allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      sandbox="allow-scripts allow-same-origin allow-presentation allow-forms"
                      style={{
                        width:'100%',
                        height:'100%',
                        minHeight:0,
                        border:0,
                        position:'absolute',
                        inset:0,
                        background:'#000',
                        display:'block'
                      }}
                    />
                  ) : (
                    <div style={{color:'#aaa',display:'grid',placeItems:'center',height:'100%',padding:20}}>
                      {lang === 'ar' ? 'اختر فيلماً أو مسلسلاً للمشاهدة' : 'Select a title to watch'}
                    </div>
                  )
                ) : selectedPlayer === 'autoembed' ? (
                  autoEmbedUrl ? (
                    <iframe
                      key={autoEmbedUrl}
                      src={autoEmbedUrl}
                      title="MOVIES7U AutoEmbed Player"
                      allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      sandbox="allow-scripts allow-same-origin allow-presentation allow-forms"
                      style={{
                        width:'100%',
                        height:'100%',
                        minHeight:0,
                        border:0,
                        position:'absolute',
                        inset:0,
                        background:'#000',
                        display:'block'
                      }}
                    />
                  ) : (
                    <div style={{color:'#aaa',display:'grid',placeItems:'center',height:'100%',padding:20}}>
                      {lang === 'ar' ? 'اختر فيلماً أو مسلسلاً للمشاهدة' : 'Select a title to watch'}
                    </div>
                  )
                ) : selectedPlayer === 'embedheaven' ? (
                  embedHeavenUrl ? (
                    <iframe
                      key={embedHeavenUrl}
                      src={embedHeavenUrl}
                      title="MOVIES7U EmbedHeaven Player"
                      allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      loading="lazy"
sandbox="allow-scripts allow-same-origin allow-presentation allow-forms"
                      style={{
                        width:'100%',
                        height:'100%',
                        minHeight:0,
                        border:0,
                        position:'absolute',
                        inset:0,
                        background:'#000',
                        display:'block'
                      }}
                    />
                  ) : (
                    <div style={{color:'#aaa',display:'grid',placeItems:'center',height:'100%',padding:20}}>
                      {lang === 'ar' ? 'اختر فيلماً أو مسلسلاً للمشاهدة' : 'Select a title to watch'}
                    </div>
                  )
                ) : (
                  (selectedPlayer === 'binge' ? bingeUrl : selectedPlayer === 'embedwave' ? embedWaveUrl : selectedPlayer === 'yapgrid' ? yapgridUrl : vidLinkUrl) ? (
                    <iframe
                      key={selectedPlayer === 'binge' ? bingeUrl : selectedPlayer === 'embedwave' ? embedWaveUrl : selectedPlayer === 'yapgrid' ? yapgridUrl : vidLinkUrl}
                      src={selectedPlayer === 'binge' ? bingeUrl : selectedPlayer === 'embedwave' ? embedWaveUrl : selectedPlayer === 'yapgrid' ? yapgridUrl : vidLinkUrl}
                      title="MOVIES7U Player"
                      allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      style={{width:'100%',height:'100%',border:0}}
                    />
                  ) : (
                    <div style={{
                      color:'#aaa',
                      display:'grid',
                      placeItems:'center',
                      height:'100%',
                      padding:20,
                      textAlign:'center'
                    }}>
                      {lang === 'ar' ? 'اختر فيلماً أو مسلسلاً للمشاهدة' : 'Select a title to watch'}
                    </div>
                  )
                )}
              </div>

              <div className="detail-player-fullscreen-row">
                <button
                  type="button"
                  className="hero-button"
                  onClick={openPlayerFullscreen}
                  style={{fontSize:12,padding:'6px 12px',minHeight:32}}
                >
                  ⛶ {lang === 'ar' ? 'تكبير الشاشة' : 'Fullscreen'}
                </button>
              </div>

                
                <div className="movies7u-subtitle-notice">
                  {lang === 'ar'
                    ? '💡 للترجمة العربية المتزامنة، استخدم SERVER 2 أو SERVER 5.'
                    : '💡 For synchronized Arabic subtitles, use SERVER 2 or SERVER 5.'}
                </div>
              </section>
              {[
                {
                  key: 'franchiseRecommendations',
                  title: lang === 'ar' ? 'من نفس السلسلة' : 'From the Same Franchise'
                },
                {
                  key: 'genreRecommendations',
                  title: lang === 'ar' ? 'من نفس التصنيف' : 'Same Genre'
                },
                {
                  key: 'recommendations',
                  title: lang === 'ar' ? 'قد يعجبك أيضاً' : 'You May Also Like'
                }
              ].map(group => (
                selected[group.key]?.length > 0 && (
                  <section className="detail-extra-section" key={group.key}>
                    <h3>{group.title}</h3>
                    <div className="detail-recommend-grid detail-horizontal-strip">
                      {selected[group.key].map(item => (
                        <button
                          className="detail-recommend-card"
                          key={item.id}
                          onClick={() => openItem(item)}
                        >
                          <img src={item.poster} alt={item.title} loading="lazy" />
                          <strong>{item.title}</strong>
                          <span>{item.year || '—'} · ★ {item.rating}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                )
              ))}
          </div>
<footer className="footer">
        <a className="brand footer-brand" href="#home" aria-label="MOVIES7U">
          <svg className="brand-logo" viewBox="0 0 100 70" role="img" aria-label="MOVIES7U logo">
            <defs>
              <linearGradient id="footerBrandRed" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff5265"/>
                <stop offset="100%" stopColor="#d90020"/>
              </linearGradient>
            </defs>
            <path d="M18 8 Q18 2 26 6 L72 31 Q80 36 72 41 L26 65 Q18 69 18 60 Z" fill="url(#footerBrandRed)"/>
            <path d="M5 43 C20 18 65 13 91 27 L83 39 C58 28 29 35 14 55 Z" fill="none" stroke="#ff263f" strokeWidth="8" strokeLinecap="round"/>
            <path d="M5 43 C20 18 65 13 91 27" fill="none" stroke="#151515" strokeWidth="2.5" strokeDasharray="5 5"/>
            <path d="M14 55 C29 35 58 28 83 39" fill="none" stroke="#151515" strokeWidth="2.5" strokeDasharray="5 5"/>
          </svg>
          <span className="brand-name">MOVIES<b>7U</b></span>
        </a>
        <p>{t.footer}</p>
        <small>© 2026 MOVIES7U — Use content you own or are licensed to distribute.</small>
        <div className="tmdb-credit">This product uses the TMDB API but is not endorsed or certified by TMDB.</div>
        <div className="movies7u-socials">
          <a
            href="https://www.instagram.com/movies7u_off/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MOVIES7U on Instagram"
            title="Instagram"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
  <defs>
    <linearGradient id="instagram-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFDC80"/>
      <stop offset="35%" stop-color="#F77737"/>
      <stop offset="65%" stop-color="#E1306C"/>
      <stop offset="100%" stop-color="#833AB4"/>
    </linearGradient>
  </defs>
  <rect x="3" y="3" width="18" height="18" rx="5"
    fill="none" stroke="url(#instagram-gradient)" stroke-width="2"/>
  <circle cx="12" cy="12" r="4"
    fill="none" stroke="url(#instagram-gradient)" stroke-width="2"/>
  <circle cx="17.5" cy="6.5" r="1.3" fill="#E1306C"/>
</svg>
          </a>
          <a
            className="facebook-link"
            href="https://www.facebook.com/share/1EPHHGWX7o/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MOVIES7U on Facebook"
            title="Facebook"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M24 12a12 12 0 1 0-13.875 11.85v-8.386H7.078V12h3.047V9.356c0-3.007 1.792-4.669 4.533-4.669 1.313 0 2.686.235 2.686.235v2.953h-1.513c-1.49 0-1.956.925-1.956 1.874V12h3.328l-.532 3.464h-2.796v8.386A12.002 12.002 0 0 0 24 12z"/>
            </svg>
          </a>

          <a
            className="x-link"
            href="https://x.com/movies7u"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MOVIES7U on X"
            title="X"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M18.901 1.153h3.68l-8.04 9.19L24 22.847h-7.406l-5.8-7.584-6.78 7.584H.33l8.6-9.83L0 1.153h7.594l5.243 6.932zm-1.293 19.49h2.039L6.486 3.24H4.298z"/>
            </svg>
          </a>
        </div>
      </footer>
        </main>
      )}

      {accountOpen && (
        <div className="modal-backdrop" onClick={closeAdminRoute}>
          <section
            className="admin-login-modal"
            dir={rtl ? 'rtl' : 'ltr'}
            onClick={e => e.stopPropagation()}
          >
            <button className="admin-close" onClick={closeAdminRoute}>×</button>

            {adminAuthenticated ? (
              <>
                <span className="admin-kicker">MOVIES7U CONTROL</span>
                <h2>{lang === 'ar' ? 'لوحة تحكم المدير' : 'Admin Dashboard'}</h2>
                <p>{lang === 'ar' ? 'مرحباً بك في لوحة إدارة MOVIES7U' : 'Welcome to MOVIES7U administration'}</p>

<div style={{margin:'22px 0',textAlign:'start'}}>
  <h3 style={{marginBottom:12}}>
    {lang === 'ar' ? 'نظرة عامة' : 'Overview'}
  </h3>

  <div style={{
    display:'grid',
    gridTemplateColumns:'repeat(auto-fit,minmax(125px,1fr))',
    gap:10
  }}>
    {[
      {
        label:lang === 'ar' ? 'إجمالي الأعمال' : 'Total Titles',
        value:items.length
      },
      {
        label:lang === 'ar' ? 'الأفلام' : 'Movies',
        value:items.filter(x => String(x.id || '').startsWith('movie-')).length
      },
      {
        label:lang === 'ar' ? 'المسلسلات' : 'TV Shows',
        value:items.filter(x => String(x.id || '').startsWith('tv-')).length
      },
      {
        label:lang === 'ar' ? 'الأعمال الظاهرة' : 'Visible',
        value:items.filter(x => !adminHiddenIds.includes(String(x.id))).length
      },
      {
        label:lang === 'ar' ? 'الأعمال المخفية' : 'Hidden',
        value:adminHiddenIds.length
      }
    ].map((stat, index) => (
      <div key={index} style={{
        background:'#17171c',
        border:'1px solid #333',
        borderRadius:10,
        padding:'14px 10px',
        textAlign:'center'
      }}>
        <strong style={{
          display:'block',
          fontSize:25,
          color:'#e50914',
          marginBottom:5
        }}>{stat.value}</strong>
        <span style={{fontSize:12,color:'#bbb'}}>{stat.label}</span>
      </div>
    ))}
  </div>
  <p style={{fontSize:11,color:'#888',marginTop:9}}>
    {lang === 'ar'
      ? 'الإحصائيات تخص الأعمال المحمّلة في الموقع وقائمة الإخفاء.'
      : 'Statistics cover titles loaded on the website and the hidden list.'}
  </p>
</div>


<div style={{margin:'24px 0',textAlign:'start'}}>
  <h3 style={{marginBottom:12}}>
    {lang === 'ar' ? 'إحصائيات الزوار والزيارات' : 'Visitor Analytics'}
  </h3>

  {adminAnalyticsError && (
    <p style={{color:'#ff7777',fontSize:13}}>{adminAnalyticsError}</p>
  )}

  {!adminAnalytics ? (
    <p style={{color:'#aaa',fontSize:13}}>
      {lang === 'ar' ? 'جارٍ تحميل الإحصائيات...' : 'Loading analytics...'}
    </p>
  ) : (
    <>
      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(auto-fit,minmax(125px,1fr))',
        gap:10
      }}>
        {[
          {
            label:lang === 'ar' ? 'المتواجدون الآن' : 'Online Now',
            value:adminAnalytics.activeNow
          },
          {
            label:lang === 'ar' ? 'زيارات اليوم' : "Today's Visits",
            value:adminAnalytics.todayVisits
          },
          {
            label:lang === 'ar' ? 'زيارات هذا الشهر' : 'Monthly Visits',
            value:adminAnalytics.monthlyVisits
          },
          {
            label:lang === 'ar' ? 'إجمالي الزيارات' : 'Total Visits',
            value:adminAnalytics.totalVisits
          },
          {
            label:lang === 'ar' ? 'مشاهدات اليوم' : "Today's Page Views",
            value:adminAnalytics.todayPageViews
          },
          {
            label:lang === 'ar' ? 'إجمالي المشاهدات' : 'Total Page Views',
            value:adminAnalytics.totalPageViews
          }
        ].map((stat, index) => (
          <div key={index} style={{
            background:'#17171c',
            border:'1px solid #333',
            borderRadius:10,
            padding:'14px 10px',
            textAlign:'center'
          }}>
            <strong style={{
              display:'block',
              fontSize:25,
              color:index === 0 ? '#35d07f' : '#e50914',
              marginBottom:5
            }}>{Number(stat.value || 0).toLocaleString()}</strong>
            <span style={{fontSize:12,color:'#bbb'}}>{stat.label}</span>
          </div>
        ))}
      </div>

      <h4 style={{margin:'22px 0 12px'}}>
        {lang === 'ar' ? 'الزيارات خلال آخر 7 أيام' : 'Visits in the Last 7 Days'}
      </h4>

      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(7,minmax(0,1fr))',
        gap:8,
        alignItems:'end',
        minHeight:145,
        padding:'12px 8px',
        background:'#17171c',
        border:'1px solid #333',
        borderRadius:10
      }}>
        {(() => {
          const days = adminAnalytics.last7Days || []
          const max = Math.max(1, ...days.map(day => Number(day.visits) || 0))

          return days.map(day => (
            <div key={day.date} style={{
              display:'flex',
              flexDirection:'column',
              alignItems:'center',
              justifyContent:'end',
              gap:6,
              minWidth:0,
              height:120
            }}>
              <span style={{fontSize:10,color:'#ddd'}}>
                {Number(day.visits || 0)}
              </span>
              <div style={{
                width:'70%',
                minWidth:8,
                height:Math.max(3, (Number(day.visits || 0) / max) * 78),
                background:'#e50914',
                borderRadius:'5px 5px 0 0'
              }} />
              <span style={{fontSize:9,color:'#aaa'}}>
                {day.date.slice(5)}
              </span>
            </div>
          ))
        })()}
      </div>

      <p style={{fontSize:11,color:'#888',marginTop:9}}>
        {lang === 'ar'
          ? 'الزائر النشط: زائر أرسل تحديثاً خلال آخر 90 ثانية. الزيارة الجديدة تُحتسب بعد 30 دقيقة من عدم النشاط.'
          : 'Online means activity within 90 seconds. A new visit is counted after 30 minutes of inactivity.'}
      </p>
    </>
  )}
</div>

<div className="admin-content-tools" style={{margin:'22px 0',textAlign:'start'}}>
  <h3 style={{marginBottom:12}}>
    {lang === 'ar' ? 'إدارة الأفلام والمسلسلات' : 'Movies & TV Management'}
  </h3>

  <div style={{display:'flex',gap:8,marginBottom:12,flexWrap:'wrap'}}>
    <button type="button" className="filter"
      onClick={() => {
        setAdminContentType('movie')
        setAdminContentResults([])
        setAdminContentSearched(false)
      }}
      style={{borderColor:adminContentType === 'movie' ? '#e50914' : undefined}}>
      {lang === 'ar' ? 'الأفلام' : 'Movies'}
    </button>
    <button type="button" className="filter"
      onClick={() => {
        setAdminContentType('tv')
        setAdminContentResults([])
        setAdminContentSearched(false)
      }}
      style={{borderColor:adminContentType === 'tv' ? '#e50914' : undefined}}>
      {lang === 'ar' ? 'المسلسلات' : 'TV Shows'}
    </button>
  </div>

  <div style={{display:'flex',gap:8,marginBottom:12}}>
    <input
      type="search"
      value={adminContentSearch}
      onChange={e => {
        setAdminContentSearch(e.target.value)
        setAdminContentSearched(false)
      }}
      onKeyDown={e => {
        if (e.key === 'Enter') {
          e.preventDefault()
          e.currentTarget.parentElement.querySelector('button')?.click()
        }
      }}
      placeholder={lang === 'ar' ? 'ابحث عن فيلم أو مسلسل...' : 'Search titles...'}
      style={{width:'100%',minWidth:0}}
    />
    <button
      type="button"
      className="filter"
      disabled={adminContentBusy || adminContentSearch.trim().length < 2}
      onClick={async () => {
        setAdminContentBusy(true)
        setAdminContentMessage('')
        setAdminContentSearched(false)
        try {
          const params = new URLSearchParams({
            type: adminContentType,
            query: adminContentSearch.trim()
          })
          const response = await fetch('/api/admin/content-search?' + params, {
            credentials:'same-origin'
          })
          const data = await response.json()
          if (!response.ok) throw new Error(data.error || 'Search failed')
          setAdminContentResults(Array.isArray(data.results) ? data.results : [])
          setAdminContentSearched(true)
          if (!data.results?.length) {
            setAdminContentMessage(lang === 'ar'
              ? 'لم يتم العثور على نتائج'
              : 'No results found')
          }
        } catch (error) {
          setAdminContentMessage(lang === 'ar'
            ? 'فشل البحث. تحقق من اتصال السيرفر.'
            : 'Search failed. Check server connection.')
        } finally {
          setAdminContentBusy(false)
        }
      }}
    >
      {adminContentBusy
        ? '...'
        : (lang === 'ar' ? 'بحث' : 'Search')}
    </button>
  </div>

  {adminContentMessage && (
    <p style={{fontSize:13,color:'#f0b35a',margin:'8px 0'}}>{adminContentMessage}</p>
  )}

  <div style={{display:'grid',gap:9,maxHeight:330,overflowY:'auto'}}>
    {adminContentResults.slice(0,60).map(item => {
      const itemType = String(item.id).startsWith('tv-') ? 'tv' : 'movie'
      const hidden = adminHiddenIds.includes(String(item.id))

      return (
        <div key={item.id} style={{
          display:'flex',alignItems:'center',justifyContent:'space-between',
          gap:10,padding:10,border:'1px solid #333',
          borderRadius:9,background:'#17171c'
        }}>
          <div style={{minWidth:0,flex:1}}>
            <strong style={{display:'block',fontSize:13,overflow:'hidden',textOverflow:'ellipsis'}}>
              {item.title}
            </strong>
            <small style={{color:'#999'}}>
              {item.year || '—'} · {hidden
                ? (lang === 'ar' ? 'مخفي' : 'Hidden')
                : (lang === 'ar' ? 'ظاهر' : 'Visible')}
            </small>
          </div>

          <button
            type="button"
            className="filter"
            disabled={adminContentBusy}
            onClick={async () => {
              setAdminContentBusy(true)
              setAdminContentMessage('')
              try {
                const response = await fetch('/api/admin/hidden-content', {
                  method:'POST',
                  credentials:'same-origin',
                  headers:{'Content-Type':'application/json'},
                  body:JSON.stringify({
                    type:itemType,
                    id:String(item.tmdbId),
                    hidden:!hidden
                  })
                })
                const data = await response.json()
                if (!response.ok) throw new Error(data.error || 'Request failed')
                setAdminHiddenIds(Array.isArray(data.hiddenIds) ? data.hiddenIds : [])
                setAdminContentMessage(lang === 'ar'
                  ? (hidden ? 'تم إظهار العمل بنجاح' : 'تم إخفاء العمل بنجاح')
                  : (hidden ? 'Title is now visible' : 'Title hidden successfully'))
              } catch {
                setAdminContentMessage(lang === 'ar'
                  ? 'تعذر حفظ التغيير. حاول مجدداً.'
                  : 'Could not save changes. Try again.')
              } finally {
                setAdminContentBusy(false)
              }
            }}
          >
            {hidden
              ? (lang === 'ar' ? 'إظهار' : 'Show')
              : (lang === 'ar' ? 'إخفاء' : 'Hide')}
          </button>
        </div>
      )
    })}

    {adminContentSearched && adminContentResults.length === 0 && (
      <p style={{color:'#999',textAlign:'center',padding:15}}>
        {lang === 'ar' ? 'لا توجد نتائج مطابقة.' : 'No matching titles found.'}
      </p>
    )}
  </div>

  <p style={{fontSize:11,color:'#999',marginTop:12}}>
    {lang === 'ar'
      ? 'البحث يتم مباشرة في قاعدة TMDB، ويمكنك إخفاء أو إظهار أي عمل.'
      : 'Searches TMDB directly. You can hide or show any title.'}
  </p>
</div>
<div className="admin-content-tools" style={{margin:'22px 0',textAlign:'start'}}>
  <h3>{lang === 'ar' ? 'إدارة إضافات Stremio — المشغل 2' : 'Stremio Add-ons — Player 2'}</h3>

  <input
    type="url"
    dir="ltr"
    value={stremioAdminUrl}
    onChange={e => setStremioAdminUrl(e.target.value)}
    placeholder="https://example.com/manifest.json"
    style={{width:'100%',marginBottom:10}}
  />

  <button
    type="button"
    className="filter"
    disabled={stremioAdminBusy || !stremioAdminUrl.trim()}
    onClick={async () => {
      setStremioAdminBusy(true)
      setStremioAdminMessage('')
      try {
        const response = await fetch('/api/admin/stremio-addons', {
          method:'POST',
          credentials:'same-origin',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({url:stremioAdminUrl.trim()})
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Failed')
        setStremioAdminAddons(data.addons || [])
        setStremioAdminUrl('')
        setStremioAdminMessage(lang === 'ar' ? 'تم فحص الإضافة وإضافتها.' : 'Add-on tested and added.')
      } catch (error) {
        setStremioAdminMessage(error.message)
      } finally {
        setStremioAdminBusy(false)
      }
    }}
  >
    {stremioAdminBusy ? '...' : (lang === 'ar' ? 'فحص الرابط وإضافة' : 'Test & Add')}
  </button>

  {stremioAdminMessage && <p style={{color:'#f0b35a',fontSize:13}}>{stremioAdminMessage}</p>}

  <p style={{marginTop:14}}>
    {lang === 'ar' ? 'الإضافات المفعّلة: ' : 'Enabled add-ons: '}
    {stremioAdminAddons.filter(a => a.enabled).length} / {stremioAdminAddons.length}
  </p>

  <div style={{display:'grid',gap:9}}>
    {stremioAdminAddons.map(addon => (
      <div key={addon.id} style={{padding:10,border:'1px solid #333',borderRadius:9}}>
        <strong>{addon.name}</strong>
        <small dir="ltr" style={{display:'block',color:'#999',overflowWrap:'anywhere',margin:'6px 0'}}>{addon.url}</small>
        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
          <button type="button" className="filter" disabled={stremioAdminBusy}
            onClick={async () => {
              setStremioAdminBusy(true)
              try {
                const response = await fetch('/api/admin/stremio-addons/' + encodeURIComponent(addon.id), {
                  method:'PATCH', credentials:'same-origin',
                  headers:{'Content-Type':'application/json'},
                  body:JSON.stringify({enabled:!addon.enabled})
                })
                const data = await response.json()
                if (!response.ok) throw new Error(data.error || 'Failed')
                setStremioAdminAddons(data.addons || [])
              } catch {
                setStremioAdminMessage(lang === 'ar' ? 'فشل تغيير الحالة.' : 'Update failed.')
              } finally { setStremioAdminBusy(false) }
            }}>
            {addon.enabled ? (lang === 'ar' ? 'تعطيل' : 'Disable') : (lang === 'ar' ? 'تفعيل' : 'Enable')}
          </button>

          <button type="button" className="filter" disabled={stremioAdminBusy}
            onClick={async () => {
              if (!window.confirm(lang === 'ar' ? 'حذف هذه الإضافة؟' : 'Delete this add-on?')) return
              setStremioAdminBusy(true)
              try {
                const response = await fetch('/api/admin/stremio-addons/' + encodeURIComponent(addon.id), {
                  method:'DELETE', credentials:'same-origin'
                })
                const data = await response.json()
                if (!response.ok) throw new Error(data.error || 'Failed')
                setStremioAdminAddons(data.addons || [])
              } catch {
                setStremioAdminMessage(lang === 'ar' ? 'فشل حذف الإضافة.' : 'Delete failed.')
              } finally { setStremioAdminBusy(false) }
            }}>
            {lang === 'ar' ? 'حذف' : 'Delete'}
          </button>
          <small style={{color:addon.enabled ? '#8bd49a' : '#999'}}>
            {addon.enabled ? (lang === 'ar' ? 'مفعّلة' : 'Enabled') : (lang === 'ar' ? 'معطّلة' : 'Disabled')}
          </small>
        </div>
      </div>
    ))}
  </div>
  {stremioAdminAddons.length === 0 && (
    <p style={{color:'#999'}}>{lang === 'ar' ? 'لا توجد إضافات محفوظة.' : 'No saved add-ons.'}</p>
  )}
</div>

                <button
                  className="hero-button"
                  onClick={async () => {
                    try {
                      await fetch('/api/admin/logout', {
                        method: 'POST',
                        credentials: 'same-origin'
                      })
                    } finally {
                      setAdminAuthenticated(false)
                      closeAdminRoute()
                    }
                  }}
                >
                  {lang === 'ar' ? 'تسجيل الخروج' : 'Log out'}
                </button>
              </>
            ) : (
              <>
                <span className="admin-kicker">MOVIES7U ADMIN</span>
                <h2>{lang === 'ar' ? 'دخول المدير' : 'Admin Login'}</h2>
                <p>{lang === 'ar' ? 'أدخل كلمة مرور المدير للمتابعة' : 'Enter the admin password'}</p>

                <form onSubmit={async e => {
                  e.preventDefault()
                  if (!adminPasswordInput || adminLoginBusy) return
                  setAdminLoginBusy(true)
                  setAdminMessage('')
                  try {
                    const response = await fetch('/api/admin/login', {
                      method: 'POST',
                      credentials: 'same-origin',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ password: adminPasswordInput })
                    })
                    const data = await response.json()
                    if (!response.ok) {
                      setAdminMessage(response.status === 429
                        ? (lang === 'ar' ? 'محاولات كثيرة. حاول لاحقاً.' : 'Too many attempts. Try later.')
                        : (lang === 'ar' ? 'كلمة المرور غير صحيحة' : 'Incorrect password'))
                    } else {
                      setAdminAuthenticated(true)
                      setAdminPasswordInput('')
                    }
                  } catch {
                    setAdminMessage(lang === 'ar' ? 'تعذر الاتصال بالسيرفر' : 'Server connection failed')
                  } finally {
                    setAdminLoginBusy(false)
                  }
                }}>
                  <input
                    type="password"
                    value={adminPasswordInput}
                    onChange={e => setAdminPasswordInput(e.target.value)}
                    placeholder={lang === 'ar' ? 'كلمة مرور المدير' : 'Admin password'}
                    autoComplete="current-password"
                    required
                  />
                  {adminMessage && <p className="admin-error">{adminMessage}</p>}
                  <button className="hero-button" type="submit" disabled={adminLoginBusy}>
                    {adminLoginBusy
                      ? (lang === 'ar' ? 'جارٍ التحقق...' : 'Checking...')
                      : (lang === 'ar' ? 'تسجيل الدخول' : 'Sign in')}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {!isWatchRoute && <footer className="footer">
        <a className="brand footer-brand" href="#home" aria-label="MOVIES7U">
          <svg className="brand-logo" viewBox="0 0 100 70" role="img" aria-label="MOVIES7U logo">
            <defs>
              <linearGradient id="footerBrandRed" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff5265"/>
                <stop offset="100%" stopColor="#d90020"/>
              </linearGradient>
            </defs>
            <path d="M18 8 Q18 2 26 6 L72 31 Q80 36 72 41 L26 65 Q18 69 18 60 Z" fill="url(#footerBrandRed)"/>
            <path d="M5 43 C20 18 65 13 91 27 L83 39 C58 28 29 35 14 55 Z" fill="none" stroke="#ff263f" strokeWidth="8" strokeLinecap="round"/>
            <path d="M5 43 C20 18 65 13 91 27" fill="none" stroke="#151515" strokeWidth="2.5" strokeDasharray="5 5"/>
            <path d="M14 55 C29 35 58 28 83 39" fill="none" stroke="#151515" strokeWidth="2.5" strokeDasharray="5 5"/>
          </svg>
          <span className="brand-name">MOVIES<b>7U</b></span>
        </a>
        <p>{t.footer}</p>
        <small>© 2026 MOVIES7U — Use content you own or are licensed to distribute.</small>
        <div className="tmdb-credit">This product uses the TMDB API but is not endorsed or certified by TMDB.</div>
        <div className="movies7u-socials">
          <a
            href="https://www.instagram.com/movies7u_off/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MOVIES7U on Instagram"
            title="Instagram"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
  <defs>
    <linearGradient id="instagram-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFDC80"/>
      <stop offset="35%" stop-color="#F77737"/>
      <stop offset="65%" stop-color="#E1306C"/>
      <stop offset="100%" stop-color="#833AB4"/>
    </linearGradient>
  </defs>
  <rect x="3" y="3" width="18" height="18" rx="5"
    fill="none" stroke="url(#instagram-gradient)" stroke-width="2"/>
  <circle cx="12" cy="12" r="4"
    fill="none" stroke="url(#instagram-gradient)" stroke-width="2"/>
  <circle cx="17.5" cy="6.5" r="1.3" fill="#E1306C"/>
</svg>
          </a>
          <a
            className="facebook-link"
            href="https://www.facebook.com/share/1EPHHGWX7o/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MOVIES7U on Facebook"
            title="Facebook"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M24 12a12 12 0 1 0-13.875 11.85v-8.386H7.078V12h3.047V9.356c0-3.007 1.792-4.669 4.533-4.669 1.313 0 2.686.235 2.686.235v2.953h-1.513c-1.49 0-1.956.925-1.956 1.874V12h3.328l-.532 3.464h-2.796v8.386A12.002 12.002 0 0 0 24 12z"/>
            </svg>
          </a>

          <a
            className="x-link"
            href="https://x.com/movies7u"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MOVIES7U on X"
            title="X"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M18.901 1.153h3.68l-8.04 9.19L24 22.847h-7.406l-5.8-7.584-6.78 7.584H.33l8.6-9.83L0 1.153h7.594l5.243 6.932zm-1.293 19.49h2.039L6.486 3.24H4.298z"/>
            </svg>
          </a>
        </div>
      </footer>}
    </div>
  )
}

export default App
