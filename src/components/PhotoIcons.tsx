import type { LucideProps } from "lucide-react";
import * as Lucide from "lucide-react";
import wallet from "@/assets/icon-wallet.asset.json";
import team from "@/assets/icon-team.asset.json";
import office from "@/assets/icon-office.asset.json";
import phone from "@/assets/icon-phone.asset.json";
import person from "@/assets/icon-person.asset.json";
import security from "@/assets/icon-security.asset.json";
import documents from "@/assets/icon-documents.asset.json";
import home from "@/assets/icon-home.asset.json";

// Preserve familiar utility symbols; destination icons pair photos with a symbol.
export * from "lucide-react";

function photoIcon(image: string, Symbol: Lucide.LucideIcon, showSymbol = true) {
  return function PhotoIcon({ size = 24, className = "", strokeWidth = 2, ...props }: LucideProps) {
    return (
      <span className={`photo-icon ${className}`} style={{ width: size, height: size }} aria-hidden="true" title={props["aria-label"]}>
        <img src={image} alt="" decoding="async" />
        {showSymbol && <span className="photo-icon-symbol"><Symbol strokeWidth={strokeWidth} /></span>}
      </span>
    );
  };
}

export const Home = photoIcon(home.url, Lucide.Home);
export const LayoutGrid = photoIcon(office.url, Lucide.LayoutGrid);
export const Crown = photoIcon(office.url, Lucide.Crown);
export const Factory = photoIcon(office.url, Lucide.Factory, false);
export const Building2 = photoIcon(office.url, Lucide.Building2);
export const Bot = photoIcon(office.url, Lucide.Bot);
export const User = photoIcon(person.url, Lucide.User);
export const Users = photoIcon(team.url, Lucide.Users);
export const Network = photoIcon(team.url, Lucide.Network);
export const Heart = photoIcon(team.url, Lucide.Heart);
export const IdCard = photoIcon(documents.url, Lucide.IdCard);
export const FileText = photoIcon(documents.url, Lucide.FileText);
export const ClipboardList = photoIcon(documents.url, Lucide.ClipboardList);
export const ListChecks = photoIcon(documents.url, Lucide.ListChecks);
export const Mail = photoIcon(documents.url, Lucide.Mail);
export const Bell = photoIcon(documents.url, Lucide.Bell);
export const Wallet = photoIcon(wallet.url, Lucide.Wallet);
export const WalletMinimal = photoIcon(wallet.url, Lucide.WalletMinimal);
export const Banknote = photoIcon(wallet.url, Lucide.Banknote);
export const TrendingUp = photoIcon(wallet.url, Lucide.TrendingUp);
export const CircleDollarSign = photoIcon(wallet.url, Lucide.CircleDollarSign);
export const Lock = photoIcon(security.url, Lucide.Lock);
export const KeyRound = photoIcon(security.url, Lucide.KeyRound);
export const ShieldCheck = photoIcon(security.url, Lucide.ShieldCheck);
export const Smartphone = photoIcon(phone.url, Lucide.Smartphone);
export const Download = photoIcon(phone.url, Lucide.Download);
export const Headphones = photoIcon(team.url, Lucide.Headphones);
export const Globe = photoIcon(home.url, Lucide.Globe);
export const Camera = photoIcon(phone.url, Lucide.Camera);