/**
 * Latest Instagram posts for @espressostreet_.
 * Needs INSTAGRAM_TOKEN in Vercel (Instagram API with Instagram Login, long-lived token).
 * Cached at the edge for 15 minutes so we stay well inside Instagram's rate limits.
 */
export const config = { runtime: 'edge' }

type Media = {
  id: string
  caption?: string
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'
  media_url?: string
  thumbnail_url?: string
  permalink: string
  timestamp: string
}

export default async function handler() {
  const token = process.env.INSTAGRAM_TOKEN
  if (!token) return json({ posts: [], connected: false }, 200, 60)

  const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp'
  const res = await fetch(`https://graph.instagram.com/me/media?fields=${fields}&limit=12&access_token=${encodeURIComponent(token)}`)
  if (!res.ok) return json({ posts: [], connected: true, error: 'instagram_unavailable' }, 200, 60)

  const { data = [] } = (await res.json()) as { data?: Media[] }
  const posts = data.map((m) => ({
    id: m.id,
    type: m.media_type === 'VIDEO' ? 'video' : 'image',
    image: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url,
    video: m.media_type === 'VIDEO' ? m.media_url : undefined,
    caption: (m.caption ?? '').slice(0, 140),
    url: m.permalink,
    date: m.timestamp,
  }))
  return json({ posts, connected: true }, 200, 900)
}

function json(body: unknown, status: number, maxAge: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': `public, s-maxage=${maxAge}, stale-while-revalidate=86400` },
  })
}
