export type AccountEvent =
  | { type: "deposit"; destination: string; amount: number }
  | { type: "withdraw"; origin: string; amount: number }
  | { type: "transfer"; origin: string; destination: string; amount: number }

export class Accounts {
  private readonly balances = new Map<string, number>()

  reset(): void {
    this.balances.clear()
  }

  getBalance(id: string): number | undefined {
    return this.balances.get(id)
  }

  private changeBalance(id: string, amount: number) {
    const balance = (this.balances.get(id) ?? 0) + amount
    this.balances.set(id, balance)
    return { id, balance }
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
      const account = { id: event.origin, balance }
      return { origin: account, destination: account }
    }

    return {
      origin: this.changeBalance(event.origin, -event.amount),
      destination: this.changeBalance(event.destination, event.amount),
    }
  }
}
