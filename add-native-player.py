from pathlib import Path

p = Path("src/App.jsx")
s = p.read_text()

if "function Movies7uNativePlayer" in s:
    print("Player already exists")
    raise SystemExit

anchor = "function App() {"

component = r'''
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
    setError('')

    if (/\.m3u8(?:$|[?#])/i.test(url)) {
      if (Hls.isSupported()) {
        hls = new Hls()
        hlsRef.current = hls
        hls.loadSource(url)
        hls.attachMedia(video)

        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal) {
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

    return () => {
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

'''

if anchor not in s:
    raise SystemExit("App component not found")

s = s.replace(anchor, component + anchor, 1)

anchor = '''                <div className="detail-server-buttons" style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:16}}>
                  <button'''

replacement = '''                <div className="detail-server-buttons" style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:16}}>
                  <button
                    className="hero-button"
                    onClick={() => setSelectedPlayer('native')}
                    style={{opacity:selectedPlayer === 'native' ? 1 : 0.6}}
                  >
                    MOVIES7U PLAYER
                  </button>
                  <button'''

if anchor not in s:
    raise SystemExit("Server buttons not found")

s = s.replace(anchor, replacement, 1)

anchor = '''              <div className="detail-player-frame" ref={playerFrameFullscreenRef}>
                {selectedPlayer === 'trailer' ? ('''

replacement = '''              <div
                className={`detail-player-frame ${selectedPlayer === 'native' ? 'native-player-active' : ''}`}
                ref={playerFrameFullscreenRef}
              >
                {selectedPlayer === 'native' ? (
                  <Movies7uNativePlayer lang={lang} />
                ) : selectedPlayer === 'trailer' ? ('''

if anchor not in s:
    raise SystemExit("Player frame not found")

s = s.replace(anchor, replacement, 1)

p.write_text(s)
print("Native player component added.")
