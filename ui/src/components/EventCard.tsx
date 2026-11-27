import { Button, Card, CardContent, Chip, Stack, TextField, Typography } from "@mui/material"
import { useState } from "react"
import { postEvent, type ApiResult } from "../api"
import { ResultAlert } from "./ResultAlert"

type Field = { name: string; label: string }

export function EventCard({
  title,
  type,
  fields,
  submitLabel,
}: {
  title: string
  type: "deposit" | "withdraw" | "transfer"
  fields: Field[]
  submitLabel: string
}) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [amount, setAmount] = useState("")
  const [result, setResult] = useState<ApiResult | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit() {
    const payload: Record<string, unknown> = { type, amount: Number(amount) }
    for (const field of fields) {
      payload[field.name] = values[field.name]?.trim() ?? ""
    }
    setPending(true)
    try {
      setResult(await postEvent(payload))
    } finally {
      setPending(false)
    }
  }

  return (
    <Card variant="outlined" sx={{ height: "100%" }}>
      <CardContent>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          <Chip label="POST /event" size="small" variant="outlined" />
        </Stack>

        <Stack spacing={1.5}>
          {fields.map((field) => (
            <TextField
              key={field.name}
              label={field.label}
              placeholder="100"
              size="small"
              fullWidth
              value={values[field.name] ?? ""}
              onChange={(event) =>
                setValues((previous) => ({ ...previous, [field.name]: event.target.value }))
              }
            />
          ))}
          <TextField
            label="Amount"
            placeholder="10"
            type="number"
            size="small"
            fullWidth
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </Stack>

        <Button
          fullWidth
          variant="contained"
          sx={{ mt: 2 }}
          onClick={handleSubmit}
          disabled={pending}
        >
          {pending ? "Sending…" : submitLabel}
        </Button>
        <ResultAlert result={result} />
      </CardContent>
    </Card>
  )
}
