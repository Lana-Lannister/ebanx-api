import { Alert, AlertTitle } from "@mui/material"
import type { ApiResult } from "../api"

const STATUS_LABELS: Record<number, string> = {
  [-1]: "Check your input",
  0: "Network error",
  200: "200 OK",
  201: "201 Created",
  400: "400 Bad Request — the event body didn't match what the API expects",
  404: "404 Not Found — that account doesn't exist",
  500: "500 Internal Server Error",
}

export function ResultAlert({ result }: { result: ApiResult | null }) {
  if (!result) return null

  const text = typeof result.body === "string" ? result.body : JSON.stringify(result.body, null, 2)
  const title = STATUS_LABELS[result.status] ?? `HTTP ${result.status}`

  return (
    <Alert
      severity={result.ok ? "success" : "error"}
      sx={{ mt: 2 }}
    >
      <AlertTitle sx={{ fontSize: "0.8rem" }}>{title}</AlertTitle>
      <span style={{ fontFamily: "monospace", fontSize: "0.8rem", whiteSpace: "pre-wrap" }}>
        {text}
      </span>
    </Alert>
  )
}
