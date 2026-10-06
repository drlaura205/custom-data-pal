import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, Headphones } from "lucide-react";
import { AuthGate } from "@/components/AuthGate";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";

export const Route = createFileRoute("/wallet-address-bep20")({
  head: () => ({ meta: [
    { title: "GIC | BEP-20 Wallet Address" },
    { name: "description", content: "GIC bep-20 wallet address: access your employee account, tasks and earnings." },
    { property: "og:title", content: "GIC | BEP-20 Wallet Address" },
    { property: "og:description", content: "GIC bep-20 wallet address: access your employee account, tasks and earnings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AuthGate><WalletAddressBep20 /></AuthGate>),
});

function WalletAddressBep20() {
  const { user, updateUser } = useApp();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [addr, setAddr] = useState(user?.walletAddressBep20 || "");

  if (!user) return null;

  const save = async () => {
    if (!name.trim()) return toast.error("Please enter account holder name");
    if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) {
      return toast.error("Invalid BEP-20 address. Must start with 0x and be 42 chars.");
    }
    await updateUser({ walletAddressBep20: addr });
    toast.success("BEP-20 wallet address saved");
    nav({ to: "/personal-info" });
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-slate-50 flex flex-col">
      <div className="relative bg-white px-4 pt-12 pb-4 border-b border-slate-100">
        <button onClick={() => nav({ to: "/personal-info" })} className="absolute left-3 top-12 flex h-9 w-9 items-center justify-center">
          <ChevronLeft size={24} className="text-slate-500" />
        </button>
        <h1 className="text-center text-lg font-bold text-slate-800">BEP-20 Wallet Address</h1>
      </div>

      <div className="bg-white">
        <div className="flex items-start justify-between px-5 py-4 border-b border-slate-100">
          <span className="text-[15px] font-bold text-slate-800 leading-tight">Account<br/>Holder Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.toUpperCase())}
            placeholder="Enter name"
            className="flex-1 ml-4 text-right bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <span className="text-[15px] font-bold text-slate-800">Network</span>
          <span className="text-sm text-slate-700">BEP-20 (BSC) USDT</span>
        </div>

        <div className="flex items-start justify-between px-5 py-4 border-b border-slate-100">
          <span className="text-[15px] font-bold text-slate-800 leading-tight">Wallet<br/>Address</span>
          <input
            value={addr}
            onChange={(e) => setAddr(e.target.value.trim())}
            placeholder="0x..."
            className="flex-1 ml-4 text-right bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400 font-mono"
          />
        </div>
      </div>

      <div className="px-6 pt-6">
        <p className="text-center text-sm text-slate-500 leading-relaxed">
          Please make sure that the bound BEP-20 (Binance Smart Chain) USDT address is correct, otherwise the withdrawal will not be successful.
        </p>

        <button
          onClick={save}
          className="mt-8 w-full rounded-full bg-amber-400 py-4 text-base font-bold text-white shadow active:scale-[0.98]"
        >
          Save BEP-20 wallet address
        </button>
      </div>

      <div className="fixed bottom-6 right-4 flex flex-col items-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-400 text-white shadow-lg">
          <Headphones size={22} />
        </span>
        <span className="mt-1 text-[11px] font-bold text-slate-700 leading-tight text-center">Online<br/>Service</span>
      </div>
    </div>
  );
}
