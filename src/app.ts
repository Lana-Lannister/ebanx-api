import path from "node:path"
import { fileURLToPath } from "node:url"
import express from "express"
import type { ErrorRequestHandler } from "express"
import { Accounts, MAX_AMOUNT } from "./accounts.js"
import type { AccountEvent } from "./accounts.js"

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public")

function isAccountEvent(value: unknown): value is AccountEvent {
  if (typeof value !== "object" || value === null) return false
  const { type, amount, origin, destination } = value as Record<string, unknown>
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT) {
    return false
  }

  switch (type) {
    case "deposit":
      return typeof destination === "string" && destination.length > 0
    case "withdraw":
      return typeof origin === "string" && origin.length > 0
    case "transfer":
      return typeof origin === "string" && origin.length > 0
        && typeof destination === "string" && destination.length > 0
    default:
      return false
  }
}

const handleJsonError: ErrorRequestHandler = (error, _request, response, next) => {
  if (error.type === "entity.parse.failed") {
    response.status(400).json({ error: "Invalid JSON" })
    return
  }
  next(error)
}

// Catches anything handleJsonError passes on, so an unexpected error never
// reaches Express's default handler, which would otherwise include a stack
// trace in the response.
const handleUnexpectedError: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error(error)
  response.status(500).json({ error: "Internal server error" })
}

export function createApp() {
  const app = express()
  const accounts = new Accounts()
  app.disable("x-powered-by")
  app.use(express.static(publicDir))

  app.post("/reset", (_request, response) => {
    accounts.reset()
    response.sendStatus(200)
  })

  app.get("/balance", (request, response) => {
    const id = request.query.account_id
    const balance = typeof id === "string" ? accounts.getBalance(id) : undefined

    if (balance === undefined) {
      response.status(404).json(0)
      return
    }
    response.json(balance)
  })

  app.post("/event", express.json(), (request, response) => {
    const event: unknown = request.body
    if (!isAccountEvent(event)) {
      response.status(400).json({ error: "Invalid event" })
      return
    }

    const result = accounts.apply(event)
    if (result === undefined) {
      response.status(404).json(0)
      return
    }
    response.status(201).json(result)
  })

  app.use(handleJsonError)
  app.use(handleUnexpectedError)
  return app
}
