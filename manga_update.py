from pathlib import Path

p = Path("src/App.jsx")
original = p.read_text(encoding="utf-8")
s = original

def rep(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit(
            f"STOP: {label}: found {n} matches. No changes saved."
        )
    s = s.replace(old, new, 1)

# حالات البحث عن المانجا
rep(
"  const [mangaError, setMangaError] = useState('')\n",
"  const [mangaError, setMangaError] = useState('')\n"
"  const [mainMangaResults, setMainMangaResults] = useState([])\n"
"  const [mainMangaLoading, setMainMangaLoading] = useState(false)\n"
"  const [mainMangaError, setMainMangaError] = useState('')\n",
"main manga states"
)

# تفعيل تحميل المانجا داخل الصفحة الرئيسية
rep(
"    if (!isMangaRoute) return\n",
"    if (!isMangaRoute && activeHomepageSection !== 'manga') return\n",
"manga effect condition"
)

rep(
"  }, [isMangaRoute, mangaPage, mangaSearch])\n",
"  }, [isMangaRoute, activeHomepageSection, mangaPage, mangaSearch])\n",
"manga effect dependencies"
)
# إنشاء بطاقة المانجا
rep(
"  function openMangaPage() {\n",
'''  function renderMangaCard(item) {
    return (
      <a
        className="manga-card"
        key={item.id}
        href={`https://anilist.co/manga/${item.id}`}
        target="_blank"
        rel="noopener noreferrer"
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
''',
"manga card renderer"
)
# البحث عن المانجا من شريط البحث الرئيسي
rep(
"  useEffect(() => {\n    let cancelled = false\n    const term = query.trim()\n",
'''  useEffect(() => {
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
''',
"main manga search effect"
)
# إضافة المانجا إلى أقسام الصفحة الرئيسية
rep(
"    { key: 'topRated', ar: 'الأعلى تقييماً', en: 'Top Rated' }\n",
"    { key: 'topRated', ar: 'الأعلى تقييماً', en: 'Top Rated' },\n"
"    { key: 'manga', ar: 'المانجا', en: 'Manga', emoji: '漫' }\n",
"homepage manga config"
)

# حذف زر المانجا القديم المنفصل
rep(
'''              <button
                type="button"
                className="homepage-section-nav-item"
                onClick={openMangaPage}
              >
                <span>{lang === 'ar' ? 'المانجا' : 'Manga'}</span>
              </button>
''',
"",
"old manga navigation button"
)
# محتوى قسم المانجا في الصفحة الرئيسية
rep(
"            {homepageSections && homepageSectionConfig.map(section => {\n",
'''            {activeHomepageSection === 'manga' && (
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

            {activeHomepageSection !== 'manga' && homepageSections && homepageSectionConfig.map(section => {
''',
"homepage manga section"
)

# نتائج المانجا أسفل نتائج الأفلام والمسلسلات
rep(
'''            <div className="movie-grid">
              {visibleItems.map(renderHomepageCard)}
            </div>

            {page < totalPages && (
''',
'''            <div className="movie-grid">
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
''',
"main search manga results"
)

# حفظ نسخة احتياطية ثم كتابة التعديلات
backup = Path("src/App.jsx.before-home-manga-search")
if not backup.exists():
    backup.write_text(original, encoding="utf-8")

p.write_text(s, encoding="utf-8")
print("تم تحديث قسم المانجا والبحث الرئيسي بنجاح.")
print("النسخة الاحتياطية:", backup)
