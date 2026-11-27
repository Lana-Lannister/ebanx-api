import { CssBaseline, ThemeProvider, createTheme } from "@mui/material"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./App"

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#5b8cff" },
    background: { default: "#0f1420", paper: "#171d2e" },
  },
  shape: { borderRadius: 12 },
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
