export type ApiResult = {
  ok: boolean
  status: number
  body: unknown
}

async function send(path: string, options?: RequestInit): Promise<ApiResult> {
  let response: Response
  try {
    response = await fetch(path, options)
  } catch (error) {
    // The request never reached the server (offline, DNS failure, CORS, the
    // tunnel dropped, etc.) — status 0 distinguishes this from a real HTTP
    // response so the UI can show it distinctly from a 4xx/5xx.
    return { ok: false, status: 0, body: `Network error: ${(error as Error).message}` }
  }

  const text = await response.text()
  let body: unknown = text
  try {
    body = JSON.parse(text)
  } catch {
    // Not JSON (eg the plain "OK" body from /reset), keep the raw text.
  }
  return { ok: response.ok, status: response.status, body }
}

export function getBalance(accountId: string): Promise<ApiResult> {
  return send(`/balance?account_id=${encodeURIComponent(accountId)}`)
}

export function postEvent(event: Record<string, unknown>): Promise<ApiResult> {
  return send("/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  })
}

export function resetAccounts(): Promise<ApiResult> {
  return send("/reset", { method: "POST" })
}
