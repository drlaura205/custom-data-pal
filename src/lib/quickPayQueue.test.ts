import { describe, expect, it } from "vitest";
import {
  buildQuickPayQueue,
  networkLabel,
  payoutNetAmount,
  trustWalletLink,
  type QueueableWithdrawal,
} from "./quickPayQueue";

function makeReq(overrides: Partial<QueueableWithdrawal> & { id: string }): QueueableWithdrawal {
  return {
    status: "Pending",
    amount: 5,
    netAmount: 4.6,
    address: "TYJd4KiZgaV9Bxice3PwH2CzF2ZQys8ND1",
    network: "TRC-20",
    ...overrides,
  };
}

describe("quickPayQueue", () => {
  it("keeps only pending $5 withdrawals and groups TRC-20 before BEP-20", () => {
    const list: QueueableWithdrawal[] = [
      makeReq({ id: "bep-1", network: "BEP-20", address: "0x1234567890abcdef" }),
      makeReq({ id: "paid-5", status: "Paid" }),
      makeReq({ id: "trc-1", network: "TRC-20", address: "TAAA111" }),
      makeReq({ id: "pending-10", amount: 10, netAmount: 9.2 }),
      makeReq({ id: "bep-by-addr", network: "", address: "0xabcdef1234567890" }),
      makeReq({ id: "trc-2", network: "TRC20", address: "TBBB222" }),
      makeReq({ id: "rejected-5", status: "Rejected" }),
    ];

    const queue = buildQuickPayQueue(list, 5);
    expect(queue.map((w) => w.id)).toEqual(["trc-1", "trc-2", "bep-1", "bep-by-addr"]);
  });

  it("builds Trust Wallet links with the right USDT asset and 2-decimal net amount", () => {
    const trcUrl = trustWalletLink("TAAA111", 4.6, "TRC-20");
    expect(trcUrl).toContain("asset=c195_tTR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t");
    expect(trcUrl).toContain("address=TAAA111");
    expect(trcUrl).toContain("amount=4.60");

    const bepUrl = trustWalletLink("0xabc123", 4.6, "BEP-20");
    expect(bepUrl).toContain("asset=c20000714_t0x55d398326f99059fF775485246999027B3197955");
    expect(bepUrl).toContain("address=0xabc123");
    expect(bepUrl).toContain("amount=4.60");
  });

  it("derives 8%-taxed net amount when netAmount is missing and labels networks accurately", () => {
    expect(payoutNetAmount({ amount: 5, netAmount: 4.6 })).toBe(4.6);
    expect(payoutNetAmount({ amount: 5, netAmount: 0 })).toBe(4.6);
    expect(networkLabel("TRC-20", "T123")).toBe("TRC-20");
    expect(networkLabel("", "0x123")).toBe("BEP-20");
  });
});