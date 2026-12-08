const TIMEOUT_MS = 8000

export type HubConfig = {
  hubUrl: string
  secret: string
}

export async function postHub<T>(
  config: HubConfig,
  path: string,
  body: unknown
): Promise<T> {
  const response = await fetch(`${config.hubUrl.replace(/\/$/, '')}${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-internal-secret': config.secret
    },
    body: JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })

  if (!response.ok) {
    throw new Error(`Hub ${path} responded ${response.status}`)
  }

  return (await response.json()) as T
}
