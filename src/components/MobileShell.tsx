import { ar } from "@/lib/arabic";
import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { ServiceMascot } from "./ServiceMascot";

export function MobileShell({ children, hideNav, homeStyle = false }: { children: ReactNode; hideNav?: boolean; homeStyle?: boolean }) {
  return (
    <div className={`mx-auto min-h-screen w-full max-w-md pb-24 ${homeStyle ? "employee-home" : "bg-transparent"}`}>
      <div className={`page-open ${homeStyle ? "" : "employee-page"}`}>{ar(children)}</div>
      {ar(!hideNav && !homeStyle && <ServiceMascot />)}
      {ar(!hideNav && <BottomNav homeStyle={homeStyle} />)}
    </div>
  );
}
