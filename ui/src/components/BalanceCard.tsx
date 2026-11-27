import { Button, Card, CardContent, Chip, Stack, TextField, Typography } from "@mui/material"
import { useState } from "react"
import { getBalance, type ApiResult } from "../api"
import { ResultAlert } from "./ResultAlert"

export function BalanceCard() {
  const [accountId, setAccountId] = useState("")
  const [result, setResult] = useState<ApiResult | null>(null)
  const [pending, setPending] = useState(false)

  async function handleCheck() {
    if (!accountId.trim()) {
      setResult({ ok: false, status: -1, body: "Enter an account ID" })
      return
    }
    setPending(true)
    try {
      const response = await getBalance(accountId.trim())
      setResult(
        response.ok
          ? { ...response, body: { account_id: accountId.trim(), balance: response.body } }
          : response,
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Card variant="outlined" sx={{ height: "100%" }}>
      <CardContent>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Balance
          </Typography>
          <Chip label="GET" size="small" variant="outlined" />
        </Stack>
        <TextField
          label="Account ID"
          placeholder="100"
          fullWidth
          size="small"
          value={accountId}
          onChange={(event) => setAccountId(event.target.value)}
        />
        <Button
          fullWidth
          variant="contained"
          sx={{ mt: 2 }}
          onClick={handleCheck}
          disabled={pending}
        >
          {pending ? "Checking…" : "Check balance"}
        </Button>
        <ResultAlert result={result} />
      </CardContent>
    </Card>
  )
}
