export type AccountEvent =
  | { type: "deposit"; destination: string; amount: number }
  | { type: "withdraw"; origin: string; amount: number }
  | { type: "transfer"; origin: string; destination: string; amount: number }

// Balances are stored as integer minor units (amount * SCALE) so repeated
// additions never accumulate binary floating-point rounding error the way
// summing fractional `number`s directly would (e.g. 0.1 + 0.2).

const SCALE = 1_000_000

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

  private changeBalance(id: string, amount: number) {
    const balance = (this.balances.get(id) ?? 0) + toMinorUnits(amount)
    this.balances.set(id, balance)
    return { id, balance: toMajorUnits(balance) }
  }

  apply(event: AccountEvent) {
    if (event.type === "deposit") {
      return { destination: this.changeBalance(event.destination, event.amount) }
    }

    const balance = this.balances.get(event.origin)
    if (balance === undefined) return undefined

    if (event.type === "withdraw") {
      return { origin: this.changeBalance(event.origin, -event.amount) }
    }

    if (event.origin === event.destination) {
      const account = { id: event.origin, balance: toMajorUnits(balance) }
      return { origin: account, destination: account }
    }

    return {
      origin: this.changeBalance(event.origin, -event.amount),
      destination: this.changeBalance(event.destination, event.amount),
    }
  }
}
