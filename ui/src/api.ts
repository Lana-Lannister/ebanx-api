export type ApiResult = {
  ok: boolean
  status: number
  body: unknown
}

async function send(path: string, options?: RequestInit): Promise<ApiResult> {
  const response = await fetch(path, options)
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
