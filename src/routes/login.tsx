import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useLang } from "@/context/LanguageContext";
import { LanguageMenu } from "@/components/LanguageMenu";
import { toast } from "sonner";
import { ChevronLeft, Eye, EyeOff, Check, Headphones } from "@/components/PhotoIcons";
import { REGISTRATION_COUNTRIES } from "@/lib/countries";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ChevronDown, Search } from "@/components/PhotoIcons";
import logo from "@/assets/valnix-logo-3d-ribbon.png";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: ar("Valnix | Sign In") },
    { name: "description", content: "Sign in to Valnix to complete your daily work and manage your earnings." },
    { property: "og:title", content: ar("Valnix | Sign In") },
    { property: "og:description", content: "Sign in to Valnix to complete your daily work and manage your earnings." },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://valnixq.com/login" },
    { property: "og:image", content: "https://valnixq.com/og-valnix.jpg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: ar("Valnix | Sign In") },
    { name: "twitter:description", content: "Sign in to Valnix to complete your daily work and manage your earnings." },
    { name: "twitter:image", content: "https://valnixq.com/og-valnix.jpg" },
  ] }),
  component: Login });

function Login() {
  const { login } = useApp();
  const { t, lang } = useLang();
  const nav = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [countryIso, setCountryIso] = useState("us");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = REGISTRATION_COUNTRIES.find((c) => c.iso === countryIso) ?? REGISTRATION_COUNTRIES[0];
  const dialCode = selected?.code ?? "+1";
  const filtered = REGISTRATION_COUNTRIES.filter((c) =>
    !query || [c.name, c.arabicName, c.thaiName, c.iso, c.code].some((v) => v.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem("gic:rememberPhone");
      if (saved) {
        setPhone(saved);
        setRemember(true);
      } else {
        setRemember(localStorage.getItem("gic:remember") !== "0");
      }
      const savedIso = localStorage.getItem("gic:rememberCountry");
      if (savedIso && REGISTRATION_COUNTRIES.some((c) => c.iso === savedIso)) setCountryIso(savedIso);
    } catch {}
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !password) return toast.error(ar("Enter phone and password"));
    setBusy(true);
    const r = await login(phone, password);
    setBusy(false);
    if (r.ok) {
      try {
        if (remember) {
          localStorage.setItem("gic:rememberPhone", phone);
          localStorage.setItem("gic:rememberCountry", countryIso);
          localStorage.setItem("gic:remember", "1");
        } else {
          localStorage.removeItem("gic:rememberPhone");
          localStorage.setItem("gic:remember", "0");
        }
      } catch {}
      toast.success(ar("Welcome back!"));
      nav({ to: "/home" });
    } else toast.error(ar(r.msg || "Invalid credentials"));
  };

  return (
    <div className="valnix-auth relative mx-auto min-h-screen w-full max-w-md overflow-hidden">
      
      

      <div className="page-open relative z-10 flex min-h-screen flex-col px-6 pt-4 pb-10">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => history.back()} className="p-2 -ml-2 text-foreground/80">
            <ChevronLeft size={26} />
          </Button>
          <LanguageMenu />
        </div>

        <div className="mt-10 flex flex-col items-center text-center"><img src={logo} alt={ar("")} width={1024} height={1024} className="h-24 w-24 object-contain" /><h1 className="mt-4 text-4xl font-semibold text-foreground">{ar("Valnix")}</h1><p className="mt-2 text-sm text-muted-foreground">{ar("Partner Ecosystem")}</p></div>

        <form onSubmit={submit} className="mt-10 space-y-4">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 shadow-sm">
            <Button variant="ghost" type="button" aria-label={ar("Select country")} onClick={() => setPickerOpen(true)} className="flex h-10 items-center gap-1.5 px-2 text-base">
              {ar(selected && <Flag iso={selected.iso} />)}
              <span>{ar(dialCode)}</span>
              <ChevronDown size={16} className="text-muted-foreground" />
            </Button>
            <span className="h-4 w-px bg-secondary" />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={ar(t("phone_ph"))}
              className="min-w-0 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground py-2"
            />
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-4 shadow-sm">
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={ar(t("password_ph"))}
              className="min-w-0 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
            />
            <Button variant="ghost" type="button" aria-label={ar(show ? "Hide password" : "Show password")} onClick={() => setShow((v) => !v)} className="text-muted-foreground">
              {ar(show ? <Eye size={20} /> : <EyeOff size={20} />)}
            </Button>
          </div>

          <Button variant="ghost"
            type="button"
            onClick={() => setRemember((v) => !v)}
            className="flex items-center gap-2 text-foreground"
          >
            <span className={`flex h-5 w-5 items-center justify-center rounded-full ${remember ? "bg-primary" : "bg-card border border-border"}`}>
              {ar(remember && <Check size={14} className="text-primary-foreground" strokeWidth={3} />)}
            </span>
            <span className="text-sm">{ar(t("remember"))}</span>
          </Button>

          <Button 
            type="submit"
            disabled={busy}
            className="mt-4 w-full rounded-lg bg-primary py-4 text-lg font-medium text-primary-foreground shadow-md active:scale-[0.99] transition disabled:opacity-60"
          >
            {ar(busy ? t("signing_in") : t("login_now"))}
          </Button>

          <Link
            to="/register"
            className="block w-full rounded-lg border border-border bg-card py-4 text-center text-lg font-medium text-foreground shadow-md"
          >
            {ar(t("register_now"))}
          </Link>
        </form>

        <div className="flex-1" />
      </div>

      <Sheet open={pickerOpen} onOpenChange={setPickerOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-2xl p-0">
          <SheetHeader className="px-5 pt-5">
            <SheetTitle>{ar("Select country")}</SheetTitle>
          </SheetHeader>
          <div className="px-5 py-3">
            <div className="flex items-center gap-2 rounded-full border border-border bg-background px-4 py-3">
              <Search size={16} className="text-muted-foreground" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={ar("Search country or code")}
                className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground" />
            </div>
          </div>
          <ul className="max-h-[60vh] overflow-y-auto pb-6">
            {ar(filtered.map((c) => (
              <li key={c.iso}>
                <Button variant="ghost" type="button" onClick={() => { setCountryIso(c.iso); setPickerOpen(false); setQuery(""); }}
                  className={"flex h-auto w-full justify-start rounded-none items-center gap-4 px-5 py-3.5 text-left hover:bg-secondary " + (c.iso === countryIso ? "bg-secondary" : "")}>
                  <Flag iso={c.iso} />
                  <span className="flex-1 text-base">{lang === "ar" ? c.arabicName : lang === "th" ? c.thaiName : c.name}</span>
                  <span className="font-medium text-muted-foreground">{c.code}</span>
                </Button>
              </li>
            )))}
            {ar(filtered.length === 0 && <li className="px-5 py-6 text-center text-sm text-muted-foreground">{ar("No country found")}</li>)}
          </ul>
        </SheetContent>
      </Sheet>

      <a
        href="https://t.me/camilavalnix"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-4 z-20 flex flex-col items-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary shadow-lg">
          <Headphones className="text-primary-foreground" size={26} />
        </div>
        <span className="mt-1 text-xs font-bold text-foreground leading-tight text-center">{ar("Online")}<br />{ar("Service")}</span>
      </a>
    </div>
  );
}

function Flag({ iso }: { iso: string }) {
  return <img src={`https://flagcdn.com/w40/${iso}.png`} alt={ar("")} width={24} height={16} loading="lazy" className="h-4 w-6 rounded-sm object-cover shadow-sm" />;
}
