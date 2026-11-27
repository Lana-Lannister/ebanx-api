import { Alert } from "@mui/material"
import type { ApiResult } from "../api"

export function ResultAlert({ result }: { result: ApiResult | null }) {
  if (!result) return null

  const text = typeof result.body === "string" ? result.body : JSON.stringify(result.body, null, 2)

  return (
    <Alert
      severity={result.ok ? "success" : "error"}
      sx={{ mt: 2, fontFamily: "monospace", fontSize: "0.8rem", whiteSpace: "pre-wrap" }}
    >
      {text}
    </Alert>
  )
}
