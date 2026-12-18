from pathlib import Path
from datetime import datetime
import shutil
import sys

server_path = Path("server.js")
app_path = Path("src/App.jsx")
css_path = Path("src/style.css")

server = server_path.read_text()
app = app_path.read_text()
css = css_path.read_text()

# 1) TMDB: إضافة طلبات الممثلين والأعمال المشابهة
anchor = """      const genreMap = isMovie ? movieGenres : tvGenres
"""
if server.count(anchor) != 1:
    sys.exit("توقف: لم أجد موضع genreMap المتوقع في server.js.")

extra_fetch = """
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
          return extraResponse.ok ? await extraResponse.json() : {}
        } catch {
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
server_new = server.replace(anchor, anchor + extra_fetch, 1)

old_property = """      episodesCount: item.number_of_episodes || null
"""
new_property = """      episodesCount: item.number_of_episodes || null,
        cast,
        directors,
        recommendations
"""
if server_new.count(old_property) != 1:
    sys.exit("توقف: لم أجد نهاية بيانات التفاصيل المتوقعة.")
server_new = server_new.replace(old_property, new_property, 1)

# 2) React: إضافة الأقسام أسفل المشغل
watch_marker = '<section className="detail-watch-section">'
if app.count(watch_marker) != 1:
    sys.exit("توقف: لم أجد قسم المشاهدة مرة واحدة في App.jsx.")

watch_start = app.index(watch_marker)
watch_end = app.find("</section>", watch_start)
if watch_end == -1:
    sys.exit("توقف: لم أجد نهاية قسم المشاهدة.")

modal_close = app.find("</div>", watch_end + len("</section>"))
if modal_close == -1:
    sys.exit("توقف: لم أجد نهاية حاوية التفاصيل.")

sections = """
              {selected.cast?.length > 0 && (
                <section className="detail-extra-section">
                  <h3>{lang === 'ar' ? 'طاقم التمثيل' : 'Cast'}</h3>
                  <div className="detail-people-grid">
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
                  <div className="detail-people-grid">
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

              {selected.recommendations?.length > 0 && (
                <section className="detail-extra-section">
                  <h3>{lang === 'ar' ? 'أعمال مشابهة' : 'Similar Titles'}</h3>
                  <div className="detail-recommend-grid">
                    {selected.recommendations.map(item => (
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
              )}
"""

app_new = app[:modal_close] + sections + app[modal_close:]

# 3) CSS
if ".detail-extra-section" in css:
    sys.exit("توقف: تنسيقات الأقسام الجديدة موجودة مسبقاً.")

css_addition = """

/* CIMAHUB TMDB detail extras */
.detail-extra-section {
  grid-column: 1 / -1;
  width: 100%;
  min-width: 0;
  margin-top: 12px;
  padding-top: 22px;
  border-top: 1px solid #ffffff18;
}

.detail-extra-section h3 {
  margin: 0 0 16px;
  color: #fff;
  font-size: 21px;
}

.detail-people-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: 14px;
}

.detail-person-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  text-align: center;
  color: #fff;
}

.detail-person-card img,
.detail-person-placeholder {
  width: 100%;
  max-width: 125px;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  border-radius: 10px;
  background: #242424;
}

.detail-person-placeholder {
  display: grid;
  place-items: center;
  color: #e34b55;
  font-size: 34px;
  font-weight: 800;
}

.detail-person-card strong,
.detail-recommend-card strong {
  width: 100%;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  font-size: 13px;
}

.detail-person-card span,
.detail-recommend-card span {
  color: #aaa;
  font-size: 11px;
}

.detail-recommend-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(125px, 1fr));
  gap: 15px;
}

.detail-recommend-card {
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #fff;
  text-align: start;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 7px;
  transition: transform .2s ease;
}

.detail-recommend-card:hover {
  transform: translateY(-4px);
}

.detail-recommend-card img {
  width: 100%;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  border-radius: 9px;
  background: #242424;
  border: 1px solid #ffffff18;
}

@media (max-width: 650px) {
  .detail-extra-section h3 { font-size: 18px; }
  .detail-people-grid {
    grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
    gap: 10px;
  }
  .detail-recommend-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }
}
"""
css_new = css.rstrip() + css_addition + "\n"

# 4) Save backups and apply only after all checks pass
stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
for path in (server_path, app_path, css_path):
    backup = path.with_name(path.name + ".backup_" + stamp)
    shutil.copy2(path, backup)
    print("Backup:", backup)

server_path.write_text(server_new)
app_path.write_text(app_new)
css_path.write_text(css_new)

print("SUCCESS: تمت إضافة أقسام TMDB.")
