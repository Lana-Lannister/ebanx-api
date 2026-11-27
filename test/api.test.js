import assert from "node:assert/strict"
import { once } from "node:events"
import { after, before, beforeEach, test } from "node:test"
import { createApp } from "../dist/app.js"

let server
let baseUrl

before(async () => {
  server = createApp().listen(0, "127.0.0.1")
  await once(server, "listening")
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(() => new Promise((resolve, reject) => {
  server.close((error) => error ? reject(error) : resolve())
}))

beforeEach(async () => {
  await fetch(`${baseUrl}/reset`, { method: "POST" })
})

async function expectResponse(path, status, body, options) {
  const response = await fetch(baseUrl + path, options)
  assert.equal(response.status, status, path)
  const payload = await response.text()
  assert.deepEqual(typeof body === "string" ? payload : JSON.parse(payload), body, path)
}

function postBody(body, status, result) {
  return expectResponse("/event", status, result, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  })
}

function postEvent(event, status, result) {
  return postBody(JSON.stringify(event), status, result)
}

test("HTTP contract for reset, balance, deposit, withdrawal, and transfer", async () => {
  const reset = { method: "POST" }
  const deposit = { type: "deposit", destination: "100", amount: 10 }
  await expectResponse("/balance?account_id=1234", 404, 0)
  await postEvent(deposit, 201, { destination: { id: "100", balance: 10 } })
  await postEvent(deposit, 201, { destination: { id: "100", balance: 20 } })
  await expectResponse("/balance?account_id=100", 200, 20)
  await postEvent({ type: "withdraw", origin: "200", amount: 10 }, 404, 0)
  await postEvent({ type: "withdraw", origin: "100", amount: 5 }, 201, {
    origin: { id: "100", balance: 15 },
  })
  await postEvent({ type: "transfer", origin: "100", destination: "300", amount: 15 }, 201, {
    origin: { id: "100", balance: 0 },
    destination: { id: "300", balance: 15 },
  })
  await postEvent({ type: "transfer", origin: "200", destination: "300", amount: 15 }, 404, 0)
  await expectResponse("/balance?account_id=100", 200, 0)
  await expectResponse("/balance?account_id=300", 200, 15)
  await expectResponse("/reset", 200, "OK", reset)
  await expectResponse("/balance?account_id=300", 404, 0)
})

test("balance for an unknown account returns 404 with 0", async () => {
  await expectResponse("/balance?account_id=999", 404, 0)
})

test("balance request without account_id returns 404 with 0", async () => {
  await expectResponse("/balance", 404, 0)
})

test("malformed JSON body returns 400 with an Invalid JSON error", async () => {
  await postBody("{not json", 400, { error: "Invalid JSON" })
})

test("a well-formed object that isn't a valid event returns 400", async () => {
  await postEvent({}, 400, { error: "Invalid event" })
})

test("unknown event type returns 400", async () => {
  await postEvent({ type: "interest", origin: "100", amount: 10 }, 400, { error: "Invalid event" })
})

test("deposit with a non-string destination returns 400", async () => {
  await postEvent({ type: "deposit", destination: 100, amount: 10 }, 400, { error: "Invalid event" })
})

test("deposit with an empty destination returns 400", async () => {
  await postEvent({ type: "deposit", destination: "", amount: 10 }, 400, { error: "Invalid event" })
})

test("amount of zero is rejected", async () => {
  await postEvent({ type: "deposit", destination: "100", amount: 0 }, 400, { error: "Invalid event" })
})

test("negative amount is rejected", async () => {
  await postEvent({ type: "deposit", destination: "100", amount: -5 }, 400, { error: "Invalid event" })
})

test("amount above the maximum is rejected", async () => {
  await postEvent(
    { type: "deposit", destination: "100", amount: 1_000_000_001 },
    400,
    { error: "Invalid event" },
  )
})

test("amount that overflows to Infinity is rejected", async () => {
  await postBody(
    '{"type":"deposit","destination":"100","amount":1e400}',
    400,
    { error: "Invalid event" },
  )
})

test("amount given as a string is rejected", async () => {
  await postEvent({ type: "deposit", destination: "100", amount: "10" }, 400, { error: "Invalid event" })
})

test("withdraw without an origin returns 400", async () => {
  await postEvent({ type: "withdraw", amount: 10 }, 400, { error: "Invalid event" })
})

test("transfer without a destination returns 400", async () => {
  await postEvent({ type: "transfer", origin: "100", amount: 10 }, 400, { error: "Invalid event" })
})

test("self-transfer leaves the balance unchanged", async () => {
  await postEvent({ type: "deposit", destination: "100", amount: 10 }, 201, {
    destination: { id: "100", balance: 10 },
  })
  await postEvent({ type: "transfer", origin: "100", destination: "100", amount: 10 }, 201, {
    origin: { id: "100", balance: 10 },
    destination: { id: "100", balance: 10 },
  })
  await expectResponse("/balance?account_id=100", 200, 10)
})

test("transfer to a new destination creates it", async () => {
  await postEvent({ type: "deposit", destination: "100", amount: 10 }, 201, {
    destination: { id: "100", balance: 10 },
  })
  await postEvent({ type: "transfer", origin: "100", destination: "200", amount: 4 }, 201, {
    origin: { id: "100", balance: 6 },
    destination: { id: "200", balance: 4 },
  })
})
