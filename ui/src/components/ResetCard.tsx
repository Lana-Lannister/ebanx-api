import {
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material"
import { useState } from "react"
import { resetAccounts, type ApiResult } from "../api"
import { ResultAlert } from "./ResultAlert"

export function ResetCard() {
  const [result, setResult] = useState<ApiResult | null>(null)
  const [pending, setPending] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  async function handleConfirm() {
    setConfirmOpen(false)
    setPending(true)
    try {
      setResult(await resetAccounts())
    } finally {
      setPending(false)
    }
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
          Clears every account in memory. This state is shared with anything else hitting this
          server (e.g. an automated checker run) — don't reset while one is in progress.
        </Typography>
        <Button
          variant="outlined"
          color="error"
          onClick={() => setConfirmOpen(true)}
          disabled={pending}
        >
          {pending ? "Resetting…" : "Reset all accounts"}
        </Button>
        <ResultAlert result={result} />
      </CardContent>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Reset all accounts?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This clears every account on the server, including any in-progress automated test run
            sharing it. This can't be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirm} color="error" variant="contained">
            Reset
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}
