export type AccountEvent =
  | { type: "deposit"; destination: string; amount: number }
  | { type: "withdraw"; origin: string; amount: number }
  | { type: "transfer"; origin: string; destination: string; amount: number }

// Balances are stored as integer minor units (amount * SCALE) so repeated
// additions never accumulate binary floating-point rounding error the way
// summing fractional `number`s directly would (e.g. 0.1 + 0.2).
const SCALE = 1_000_000

// Keeps amount * SCALE, and the running sum of many such amounts on one
// account, well inside Number.MAX_SAFE_INTEGER (~9.007e15), so large or
// adversarial inputs lose precision loudly (rejected by validation) rather
// than silently producing a wrong balance.
export const MAX_AMOUNT = 1_000_000_000

// Bounds how many distinct accounts can be created, since this in-memory
// store has no eviction: without a cap, repeated deposits/transfers to new
// account ids would grow the process's memory without limit.
export const MAX_ACCOUNTS = 100_000

function toMinorUnits(amount: number): number {
  return Math.round(amount * SCALE)
}

function toMajorUnits(minorUnits: number): number {
  return minorUnits / SCALE
}

export class Accounts {
  private readonly balances = new Map<string, number>()

  reset(): void {
    this.balances.clear()
  }

  getBalance(id: string): number | undefined {
    const balance = this.balances.get(id)
    return balance === undefined ? undefined : toMajorUnits(balance)
  }

  private canCreate(id: string): boolean {
    return this.balances.has(id) || this.balances.size < MAX_ACCOUNTS
  }

  // Computes what an account's balance would become after `amount`, without
  // writing it, so callers can validate every account touched by an event
  // before committing any of them, otherwise a transfer could debit the
  // origin and only then discover the destination's resulting balance is
  // unsafe, leaving the origin wrongly charged.

  private nextBalance(id: string, amount: number): number | undefined {
    const next = (this.balances.get(id) ?? 0) + toMinorUnits(amount)
    return Number.isSafeInteger(next) ? next : undefined
  }

  private commit(id: string, minorUnits: number) {
    this.balances.set(id, minorUnits)
    return { id, balance: toMajorUnits(minorUnits) }
  }

  apply(event: AccountEvent) {
    if (event.type === "deposit") {
      if (!this.canCreate(event.destination)) return undefined
      const next = this.nextBalance(event.destination, event.amount)
      if (next === undefined) return undefined
      return { destination: this.commit(event.destination, next) }
    }

    const balance = this.balances.get(event.origin)
    if (balance === undefined) return undefined

    if (event.type === "withdraw") {
      const next = this.nextBalance(event.origin, -event.amount)
      if (next === undefined) return undefined
      return { origin: this.commit(event.origin, next) }
    }

    if (event.origin === event.destination) {
      const account = { id: event.origin, balance: toMajorUnits(balance) }
      return { origin: account, destination: account }
    }

    if (!this.canCreate(event.destination)) return undefined
    const nextOrigin = this.nextBalance(event.origin, -event.amount)
    const nextDestination = this.nextBalance(event.destination, event.amount)
    if (nextOrigin === undefined || nextDestination === undefined) return undefined

    return {
      origin: this.commit(event.origin, nextOrigin),
      destination: this.commit(event.destination, nextDestination),
    }
  }
}
