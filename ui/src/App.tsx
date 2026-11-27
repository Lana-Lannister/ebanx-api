import {
  Box,
  Container,
  Grid,
  Stack,
  Typography,
} from "@mui/material"
import { BalanceCard } from "./components/BalanceCard"
import { EventCard } from "./components/EventCard"
import { ResetCard } from "./components/ResetCard"

export function App() {
  return (
    <Box sx={{ minHeight: "100vh", py: 6 }}>
      <Container maxWidth="md">
        <Stack spacing={0.5} sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            EBANX Account API
          </Typography>
          <Typography variant="body2" color="text.secondary">
            A small UI over <code>/reset</code>, <code>/balance</code> and <code>/event</code>.
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <BalanceCard />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <EventCard
              title="Deposit"
              type="deposit"
              fields={[{ name: "destination", label: "Destination account" }]}
              submitLabel="Deposit"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <EventCard
              title="Withdraw"
              type="withdraw"
              fields={[{ name: "origin", label: "Origin account" }]}
              submitLabel="Withdraw"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <EventCard
              title="Transfer"
              type="transfer"
              fields={[
                { name: "origin", label: "Origin account" },
                { name: "destination", label: "Destination account" },
              ]}
              submitLabel="Transfer"
            />
          </Grid>
          <Grid size={12}>
            <ResetCard />
          </Grid>
        </Grid>

        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 4, textAlign: "center" }}>
          Requests go to this same server, so no base URL or CORS setup is needed.
        </Typography>
      </Container>
    </Box>
  )
}
