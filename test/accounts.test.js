import assert from "node:assert/strict"
import { test } from "node:test"
import { Accounts, MAX_ACCOUNTS } from "../dist/accounts.js"

test("getBalance returns undefined for an account that was never touched", () => {
  const accounts = new Accounts()
  assert.equal(accounts.getBalance("100"), undefined)
})

test("deposit creates the account and accumulates balance", () => {
  const accounts = new Accounts()
  assert.deepEqual(accounts.apply({ type: "deposit", destination: "100", amount: 10 }), {
    destination: { id: "100", balance: 10 },
  })
  assert.deepEqual(accounts.apply({ type: "deposit", destination: "100", amount: 5 }), {
    destination: { id: "100", balance: 15 },
  })
})

test("withdraw from an unknown origin returns undefined", () => {
  const accounts = new Accounts()
  assert.equal(accounts.apply({ type: "withdraw", origin: "100", amount: 10 }), undefined)
})

test("withdraw can take the balance negative", () => {
  const accounts = new Accounts()
  accounts.apply({ type: "deposit", destination: "100", amount: 10 })
  assert.deepEqual(accounts.apply({ type: "withdraw", origin: "100", amount: 15 }), {
    origin: { id: "100", balance: -5 },
  })
})

test("transfer from an unknown origin returns undefined", () => {
  const accounts = new Accounts()
  assert.equal(
    accounts.apply({ type: "transfer", origin: "100", destination: "200", amount: 10 }),
    undefined,
  )
})

test("transfer debits the origin and credits the destination", () => {
  const accounts = new Accounts()
  accounts.apply({ type: "deposit", destination: "100", amount: 10 })
  assert.deepEqual(accounts.apply({ type: "transfer", origin: "100", destination: "200", amount: 4 }), {
    origin: { id: "100", balance: 6 },
    destination: { id: "200", balance: 4 },
  })
})

test("transfer to a new destination creates it with the transferred amount", () => {
  const accounts = new Accounts()
  accounts.apply({ type: "deposit", destination: "100", amount: 10 })
  accounts.apply({ type: "transfer", origin: "100", destination: "200", amount: 10 })
  assert.equal(accounts.getBalance("200"), 10)
})

test("self-transfer leaves the balance unchanged", () => {
  const accounts = new Accounts()
  accounts.apply({ type: "deposit", destination: "100", amount: 10 })
  assert.deepEqual(
    accounts.apply({ type: "transfer", origin: "100", destination: "100", amount: 10 }),
    {
      origin: { id: "100", balance: 10 },
      destination: { id: "100", balance: 10 },
    },
  )
  assert.equal(accounts.getBalance("100"), 10)
})

test("repeated fractional deposits don't accumulate floating-point drift", () => {
  const accounts = new Accounts()
  for (let i = 0; i < 10; i++) {
    accounts.apply({ type: "deposit", destination: "100", amount: 0.1 })
  }
  assert.equal(accounts.getBalance("100"), 1)
})

test("deposit to a new account is rejected once the account cap is reached", () => {
  const accounts = new Accounts()
  for (let i = 0; i < MAX_ACCOUNTS; i++) {
    accounts.apply({ type: "deposit", destination: `account-${i}`, amount: 1 })
  }
  assert.deepEqual(
    accounts.apply({ type: "deposit", destination: "one-too-many", amount: 1 }),
    undefined,
  )
  // An existing account can still be topped up past the cap.
  assert.deepEqual(accounts.apply({ type: "deposit", destination: "account-0", amount: 1 }), {
    destination: { id: "account-0", balance: 2 },
  })
})

test("transfer to a new destination is rejected once the account cap is reached", () => {
  const accounts = new Accounts()
  accounts.apply({ type: "deposit", destination: "origin", amount: 10 })
  for (let i = 0; i < MAX_ACCOUNTS - 1; i++) {
    accounts.apply({ type: "deposit", destination: `account-${i}`, amount: 1 })
  }
  assert.deepEqual(
    accounts.apply({ type: "transfer", origin: "origin", destination: "one-too-many", amount: 1 }),
    undefined,
  )
})

test("reset clears all accounts", () => {
  const accounts = new Accounts()
  accounts.apply({ type: "deposit", destination: "100", amount: 10 })
  accounts.reset()
  assert.equal(accounts.getBalance("100"), undefined)
})
