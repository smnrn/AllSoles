export function storeResponse(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } })
}

export async function readStoreInput(request: Request): Promise<Record<string, unknown> | null> {
  const fetchSite = request.headers.get('sec-fetch-site')
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') return null
  const contentType = request.headers.get('content-type')?.split(';')[0]?.trim()
  if (contentType !== 'application/json') return null
  if (Number(request.headers.get('content-length')) > 16_384) return null
  try {
    const raw = await request.text()
    if (raw.length > 16_384) return null
    const body: unknown = JSON.parse(raw)
    return body && typeof body === 'object' && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}
