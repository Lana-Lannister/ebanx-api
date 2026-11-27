import { Button, Card, CardContent, Chip, Stack, Typography } from "@mui/material"
import { useState } from "react"
import { resetAccounts, type ApiResult } from "../api"
import { ResultAlert } from "./ResultAlert"

export function ResetCard() {
  const [result, setResult] = useState<ApiResult | null>(null)

  async function handleReset() {
    setResult(await resetAccounts())
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Reset
          </Typography>
          <Chip label="POST /reset" size="small" variant="outlined" />
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Clears every account in memory. Useful before re-running a sequence.
        </Typography>
        <Button variant="outlined" color="error" onClick={handleReset}>
          Reset all accounts
        </Button>
        <ResultAlert result={result} />
      </CardContent>
    </Card>
  )
}
