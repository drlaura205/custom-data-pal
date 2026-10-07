import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { Globe, Check } from "@/components/PhotoIcons";
import { LANGS, useLang } from "@/context/LanguageContext";

interface Props {
  variant?: "text" | "icon";
  className?: string;
}

export function LanguageMenu({ variant = "text", className = "" }: Props) {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  return (
    <div ref={ref} className={`relative ${className}`}>
      <Button variant="ghost"
        onClick={() => setOpen((v) => !v)}
        className={
          variant === "icon"
            ? "flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow"
            : "flex items-center gap-1.5 text-base text-muted-foreground/80"
        }
        aria-label={ar(t("language"))}
      >
        {ar(variant === "icon" ? (
          <Globe size={20} />
        ) : (
          <>
            <span>{ar(current.flag)}</span>
            <span>{ar(t("language"))}</span>
          </>
        ))}
      </Button>

      {ar(open && (
        <div
          className={`absolute z-50 mt-2 w-44 overflow-hidden rounded-xl bg-card shadow-lg ring-1 ring-foreground/5 ${
            variant === "icon" ? "left-0" : "right-0"
          }`}
        >
          {ar(LANGS.map((l) => {
            const active = l.code === lang;
            return (
              <Button variant="ghost"
                key={l.code}
                onClick={() => { setLang(l.code); setOpen(false); }}
                className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm text-muted-foreground hover:bg-secondary"
              >
                <span className="flex items-center gap-2">
                  <span className="text-base">{ar(l.flag)}</span>
                  <span>{ar(l.label)}</span>
                </span>
                {ar(active && <Check size={16} className="text-primary" />)}
              </Button>
            );
          }))}
        </div>
      ))}
    </div>
  );
}
