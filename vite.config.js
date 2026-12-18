import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function movies7uSeo() {
  return {
    name: 'movies7u-seo',

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = new URL(req.url, 'http://localhost').pathname

        if (
          pathname === '/admin' ||
          pathname.startsWith('/admin/') ||
          pathname === '/watch' ||
          pathname.startsWith('/watch/')
        ) {
          res.setHeader('X-Robots-Tag', 'noindex, follow')
        }

        if (pathname === '/sitemap.xml' && req.method === 'GET') {
          try {
            const [homeResponse, sitemapResponse] = await Promise.all([
              fetch('http://127.0.0.1:3001/api/homepage?language=en', {
                signal: AbortSignal.timeout(20000)
              }),
              fetch('http://127.0.0.1:3001/api/sitemap-items', {
                signal: AbortSignal.timeout(180000)
              })
            ])

            if (!homeResponse.ok) throw new Error(`Homepage API ${homeResponse.status}`)
            if (!sitemapResponse.ok) throw new Error(`Sitemap API ${sitemapResponse.status}`)

            const homeData = await homeResponse.json()
            const sitemapData = await sitemapResponse.json()
            const urls = new Set(['https://movies7u.live/'])

            for (const key of ['featured', 'latest', 'popular', 'series', 'topRated']) {
              for (const item of homeData[key] || []) {
                const found = String(item.id || '').match(/^(movie|tv)-(\d+)$/)
                if (found) urls.add(`https://movies7u.live/${found[1]}/${found[2]}`)
              }
            }

            for (const url of sitemapData.urls || []) {
              if (/^https:\/\/movies7u\.live\/(movie|tv)\/\d+$/.test(url)) {
                urls.add(url)
              }
            }

            const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls].map(url => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>`

            res.statusCode = 200
            res.setHeader('Content-Type', 'application/xml; charset=utf-8')
            res.setHeader('Cache-Control', 'public, max-age=900')
            res.end(xml)
            return
          } catch (error) {
            console.error('[MOVIES7U SITEMAP]', error.message)
            res.statusCode = 503
            res.end('Sitemap temporarily unavailable')
            return
          }
        }

        const match = pathname.match(/^\/(movie|tv)\/(\d+)\/?$/)

        if (!match || req.method !== 'GET') return next()

        try {
          const [type, id] = match.slice(1)

          const response = await fetch(
            `http://127.0.0.1:3001/api/details/${type}/${id}?lang=en`,
            { signal: AbortSignal.timeout(10000) }
          )

          if (!response.ok) return next()

          const item = await response.json()

          const escapeHtml = value => String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;')

          const title = escapeHtml(item.title)
          const kind = type === 'movie' ? 'Movie' : 'TV Series'
          const description = escapeHtml(
            (item.desc || `${item.title} - Discover more on MOVIES7U.`)
              .replace(/\s+/g, ' ')
              .slice(0, 300)
          )

          const canonical = `https://movies7u.live/${type}/${id}`
          const image = item.backdrop || item.poster ||
            'https://movies7u.live/movies7u-logo.png'

          const metadata = `
            <title>${title}${item.year ? ` (${item.year})` : ''} | MOVIES7U</title>
            <meta name="description" content="${description}">
            <meta name="robots" content="index, follow, max-image-preview:large">
            <link rel="canonical" href="${canonical}">

            <meta property="og:type" content="website">
            <meta property="og:site_name" content="MOVIES7U">
            <meta property="og:title" content="${title} | MOVIES7U">
            <meta property="og:description" content="${description}">
            <meta property="og:url" content="${canonical}">
            <meta property="og:image" content="${escapeHtml(image)}">

            <meta name="twitter:card" content="summary_large_image">
            <meta name="twitter:title" content="${title} | MOVIES7U">
            <meta name="twitter:description" content="${description}">
            <meta name="twitter:image" content="${escapeHtml(image)}">

            <script type="application/ld+json">${JSON.stringify({
              '@context': 'https://schema.org',
              '@type': type === 'movie' ? 'Movie' : 'TVSeries',
              name: item.title,
              description: item.desc || '',
              image,
              url: canonical
            }).replace(/</g, '\\u003c')}</script>
          `

          let html = await server.transformIndexHtml(
            req.url,
            await (await import('node:fs/promises')).readFile(
              'index.html',
              'utf8'
            )
          )

          html = html
            .replace(/<title>[\s\S]*?<\/title>/i, '')
            .replace(/<meta\s+name=["']description["'][^>]*>\s*/i, '')
            .replace('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">')
            .replace('</head>', `${metadata}\n</head>`)

          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.setHeader('Cache-Control', 'public, max-age=300')
          res.end(html)

        } catch (error) {
          console.error('[MOVIES7U SEO]', error.message)
          next()
        }
      })
    }
  }
}

export default defineConfig({
  plugins: [react(), movies7uSeo()],
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
})
