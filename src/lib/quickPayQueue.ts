export interface QueueableWithdrawal {
  id: string;
  status: string;
  amount: number;
  netAmount: number;
  address: string;
  network: string;
}

export function isBepNetwork(network: string, address: string): boolean {
  return /bep|bsc|bnb/i.test(network || "") || (address || "").startsWith("0x");
}

export function networkLabel(network: string, address: string): "BEP-20" | "TRC-20" {
  return isBepNetwork(network, address) ? "BEP-20" : "TRC-20";
}

export function payoutNetAmount(w: Pick<QueueableWithdrawal, "amount" | "netAmount">): number {
  if (Number.isFinite(w.netAmount) && w.netAmount > 0) return w.netAmount;
  return Math.round(w.amount * 0.92 * 100) / 100;
}

// Opens Trust Wallet's send screen with the USDT asset, address and amount prefilled.
export function trustWalletLink(address: string, amount: number, network: string): string {
  const isBep = isBepNetwork(network, address);
  const asset = isBep
    ? "c20000714_t0x55d398326f99059fF775485246999027B3197955"
    : "c195_tTR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";
  const amt = (Math.round(amount * 100) / 100).toFixed(2);
  return `https://link.trustwallet.com/send?asset=${asset}&address=${encodeURIComponent(address)}&amount=${amt}`;
}

// Filters pending withdrawals for the target amount and groups TRC-20 before BEP-20.
export function buildQuickPayQueue<T extends QueueableWithdrawal>(
  withdrawals: T[],
  targetAmount = 5,
): T[] {
  const matching = withdrawals.filter(
    (w) => w.status === "Pending" && Math.abs(w.amount - targetAmount) < 0.005,
  );
  const trc = matching.filter((w) => !isBepNetwork(w.network, w.address));
  const bep = matching.filter((w) => isBepNetwork(w.network, w.address));
  return [...trc, ...bep];
}