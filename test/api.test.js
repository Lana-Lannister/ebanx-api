import assert from "node:assert/strict"
import { once } from "node:events"
import { test } from "node:test"
import { createApp } from "../dist/app.js"

test("HTTP contract for reset, balance, deposit, withdrawal, and transfer", async (t) => {
  const server = createApp().listen(0, "127.0.0.1")
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  }))
  await once(server, "listening")
  const baseUrl = `http://127.0.0.1:${server.address().port}`

  async function expectResponse(path, status, body, options) {
    const response = await fetch(baseUrl + path, options)
    assert.equal(response.status, status, path)
    const payload = await response.text()
    assert.deepEqual(typeof body === "string" ? payload : JSON.parse(payload), body, path)
  }

  function postEvent(event, status, result) {
    return expectResponse("/event", status, result, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
    })
  }

  const reset = { method: "POST" }
  const deposit = { type: "deposit", destination: "100", amount: 10 }
  await expectResponse("/reset", 200, "OK", reset)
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
