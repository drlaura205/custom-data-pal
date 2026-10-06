import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useLang } from "@/context/LanguageContext";
import { LanguageMenu } from "@/components/LanguageMenu";
import { checkInviteCode } from "@/lib/invite.functions";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { toast } from "sonner";
import { ChevronLeft, Smartphone, Lock, ShieldCheck, Heart, Headphones, User, Mail, ChevronDown, Search } from "@/components/PhotoIcons";
import logo from "@/assets/valnix-logo.svg";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [
    { title: "Valnix | Registration" },
    { name: "description", content: "Valnix registration: access your employee account, work items and earnings." },
    { property: "og:title", content: "Valnix | Registration" },
    { property: "og:description", content: "Valnix registration: access your employee account, work items and earnings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Register });

function Register() {
  const { register, login } = useApp();
  const { t } = useLang();
  const nav = useNavigate();
  const [phone, setPhone] = useState("");
  const [dialCode, setDialCode] = useState("+591");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [verify, setVerify] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");

  const countries: { iso: string; code: string; name: string; flag: string }[] = [
    { iso: "bo", code: "+591", name: "Bolivia", flag: "🇧🇴" },
    { iso: "us", code: "+1", name: "USA / Canada", flag: "🇺🇸" },
    { iso: "gb", code: "+44", name: "United Kingdom", flag: "🇬🇧" },
    { iso: "fr", code: "+33", name: "France", flag: "🇫🇷" },
    { iso: "de", code: "+49", name: "Germany", flag: "🇩🇪" },
    { iso: "es", code: "+34", name: "Spain", flag: "🇪🇸" },
    { iso: "it", code: "+39", name: "Italy", flag: "🇮🇹" },
    { iso: "pt", code: "+351", name: "Portugal", flag: "🇵🇹" },
    { iso: "br", code: "+55", name: "Brazil", flag: "🇧🇷" },
    { iso: "mx", code: "+52", name: "Mexico", flag: "🇲🇽" },
    { iso: "ar", code: "+54", name: "Argentina", flag: "🇦🇷" },
    { iso: "cl", code: "+56", name: "Chile", flag: "🇨🇱" },
    { iso: "co", code: "+57", name: "Colombia", flag: "🇨🇴" },
    { iso: "ve", code: "+58", name: "Venezuela", flag: "🇻🇪" },
    { iso: "pe", code: "+51", name: "Peru", flag: "🇵🇪" },
    { iso: "ec", code: "+593", name: "Ecuador", flag: "🇪🇨" },
    { iso: "py", code: "+595", name: "Paraguay", flag: "🇵🇾" },
    { iso: "uy", code: "+598", name: "Uruguay", flag: "🇺🇾" },
    { iso: "in", code: "+91", name: "India", flag: "🇮🇳" },
    { iso: "cn", code: "+86", name: "China", flag: "🇨🇳" },
    { iso: "jp", code: "+81", name: "Japan", flag: "🇯🇵" },
    { iso: "kr", code: "+82", name: "South Korea", flag: "🇰🇷" },
    { iso: "id", code: "+62", name: "Indonesia", flag: "🇮🇩" },
    { iso: "ph", code: "+63", name: "Philippines", flag: "🇵🇭" },
    { iso: "my", code: "+60", name: "Malaysia", flag: "🇲🇾" },
    { iso: "sg", code: "+65", name: "Singapore", flag: "🇸🇬" },
    { iso: "th", code: "+66", name: "Thailand", flag: "🇹🇭" },
    { iso: "vn", code: "+84", name: "Vietnam", flag: "🇻🇳" },
    { iso: "pk", code: "+92", name: "Pakistan", flag: "🇵🇰" },
    { iso: "bd", code: "+880", name: "Bangladesh", flag: "🇧🇩" },
    { iso: "ae", code: "+971", name: "UAE", flag: "🇦🇪" },
    { iso: "sa", code: "+966", name: "Saudi Arabia", flag: "🇸🇦" },
    { iso: "tr", code: "+90", name: "Turkey", flag: "🇹🇷" },
    { iso: "eg", code: "+20", name: "Egypt", flag: "🇪🇬" },
    { iso: "za", code: "+27", name: "South Africa", flag: "🇿🇦" },
    { iso: "ng", code: "+234", name: "Nigeria", flag: "🇳🇬" },
    { iso: "ke", code: "+254", name: "Kenya", flag: "🇰🇪" },
    { iso: "ma", code: "+212", name: "Morocco", flag: "🇲🇦" },
    { iso: "ru", code: "+7", name: "Russia", flag: "🇷🇺" },
    { iso: "ua", code: "+380", name: "Ukraine", flag: "🇺🇦" },
    { iso: "pl", code: "+48", name: "Poland", flag: "🇵🇱" },
    { iso: "nl", code: "+31", name: "Netherlands", flag: "🇳🇱" },
    { iso: "be", code: "+32", name: "Belgium", flag: "🇧🇪" },
    { iso: "ch", code: "+41", name: "Switzerland", flag: "🇨🇭" },
    { iso: "se", code: "+46", name: "Sweden", flag: "🇸🇪" },
    { iso: "no", code: "+47", name: "Norway", flag: "🇳🇴" },
    { iso: "dk", code: "+45", name: "Denmark", flag: "🇩🇰" },
    { iso: "fi", code: "+358", name: "Finland", flag: "🇫🇮" },
    { iso: "au", code: "+61", name: "Australia", flag: "🇦🇺" },
    { iso: "nz", code: "+64", name: "New Zealand", flag: "🇳🇿" },
  ];

  const selected = countries.find((c) => c.code === dialCode);
  const q = query.trim().toLowerCase();
  const filtered = countries.filter((c) => !q || c.name.toLowerCase().includes(q) || c.code.includes(q));

  const [captcha, setCaptcha] = useState("");
  useEffect(() => { setCaptcha(String(Math.floor(1000 + Math.random() * 9000))); }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const c = new URLSearchParams(window.location.search).get("code");
    if (c) setCode(c);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || name.trim().length > 80) return toast.error("Enter your full name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) || email.trim().length > 255) return toast.error("Enter a valid email address");
    if (!phone) return toast.error("Phone number required");
    if (password.length < 6) return toast.error("Password must be 6+ characters");
    if (password !== confirm) return toast.error("Passwords do not match");
    if (verify !== captcha) return toast.error("Verification code is incorrect");
    if (!code) return toast.error("Invitation code required");
    setBusy(true);
    const trimmed = code.trim();
    try {
      const res = await checkInviteCode({ data: { code: trimmed } });
      if (!res.valid) {
        setBusy(false);
        return toast.error("Invalid invitation code");
      }
    } catch {
      setBusy(false);
      return toast.error("Could not verify invitation code. Try again.");
    }
    const r = await register({ phone, password, invitationCode: code.trim(), name: name.trim(), email: email.trim(), dialCode });
    if (!r.ok) { setBusy(false); return toast.error(r.msg); }
    const l = await login(phone, password);
    setBusy(false);
    if (l.ok) { toast.success("Account created!"); nav({ to: "/home" }); }
    else { toast.success("Account created. Please log in."); nav({ to: "/login" }); }
  };

  return (
    <div className="valnix-auth relative mx-auto min-h-screen w-full max-w-md overflow-hidden bg-background">
      
      

      <div className="relative z-10 flex min-h-screen flex-col px-6 pt-4 pb-10">
        <div className="flex items-center justify-between">
          <Link to="/login" className="p-2 -ml-2 text-foreground/80">
            <ChevronLeft size={26} />
          </Link>
          <LanguageMenu />
        </div>

        <div className="mt-10 flex flex-col items-center text-center"><img src={logo} alt="" className="h-16 w-16" /><h1 className="mt-4 text-4xl font-semibold text-foreground">Valnix</h1><p className="mt-2 text-sm text-muted-foreground">Partner Ecosystem</p></div>

        <form onSubmit={submit} className="mt-10 space-y-3">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-4 shadow-sm">
            <User size={20} className="text-primary" />
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" maxLength={80} autoComplete="name"
              className="min-w-0 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground" />
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-4 shadow-sm">
            <Mail size={20} className="text-primary" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" maxLength={255} autoComplete="email"
              className="min-w-0 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground" />
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 shadow-sm">
            <Smartphone size={20} className="text-primary ml-2" />
            <button type="button" onClick={() => setPickerOpen(true)} className="flex h-10 items-center gap-1.5 px-2 text-base">
              {selected && <Flag iso={selected.iso} />}
              <span>{dialCode}</span>
              <ChevronDown size={16} className="text-muted-foreground" />
            </button>
            <span className="h-4 w-px bg-secondary" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("phone_ph")}
              className="min-w-0 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground py-2" />
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-4 shadow-sm">
            <Lock size={20} className="text-foreground" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("password_ph")}
              className="min-w-0 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground" />
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-4 shadow-sm">
            <Lock size={20} className="text-foreground" />
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={t("confirm_ph")}
              className="min-w-0 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground" />
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-4 shadow-sm">
            <ShieldCheck size={20} className="text-primary" />
            <input value={verify} onChange={(e) => setVerify(e.target.value)} placeholder={t("captcha_ph")}
              className="min-w-0 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground" />
            <span className="text-foreground font-medium tracking-normal">{captcha}</span>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-4 shadow-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary">
              <Heart size={14} className="text-destructive fill-primary" />
            </span>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("invite_ph")}
              className="min-w-0 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground" />
          </div>

          <Button type="submit" disabled={busy}
            className="mt-4 w-full rounded-lg bg-primary py-4 text-lg font-medium text-primary-foreground shadow-md active:scale-[0.99] transition disabled:opacity-60">
            {busy ? t("creating") : t("register_now")}
          </Button>

          <Button variant="ghost" type="button"
            className="w-full rounded-lg border border-border bg-card py-4 text-lg font-medium text-foreground shadow-md">
            {t("download_app")}
          </Button>

          <p className="pt-2 text-sm text-muted-foreground">
            {t("have_account")}{" "}
            <Link to="/login" className="text-primary font-medium">{t("login")}</Link>
          </p>
        </form>

        <div className="flex-1" />
      </div>

      <Sheet open={pickerOpen} onOpenChange={setPickerOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-2xl p-0">
          <SheetHeader className="px-5 pt-5">
            <SheetTitle>Select country</SheetTitle>
          </SheetHeader>
          <div className="px-5 py-3">
            <div className="flex items-center gap-2 rounded-full border border-border bg-background px-4 py-3">
              <Search size={16} className="text-muted-foreground" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search country or code"
                className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground" />
            </div>
          </div>
          <ul className="max-h-[60vh] overflow-y-auto pb-6">
            {filtered.map((c) => (
              <li key={c.code}>
                <button type="button" onClick={() => { setDialCode(c.code); setPickerOpen(false); setQuery(""); }}
                  className={"flex w-full items-center gap-4 px-5 py-3.5 text-left hover:bg-secondary " + (c.code === dialCode ? "bg-secondary" : "")}>
                  <Flag iso={c.iso} />
                  <span className="flex-1 text-base">{c.name}</span>
                  <span className="font-medium text-muted-foreground">{c.code}</span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && <li className="px-5 py-6 text-center text-sm text-muted-foreground">No country found</li>}
          </ul>
        </SheetContent>
      </Sheet>

      <a
        href="https://t.me/globalsuuport2"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-4 z-20 flex flex-col items-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary shadow-lg">
          <Headphones className="text-primary-foreground" size={26} />
        </div>
        <span className="mt-1 text-xs font-bold text-foreground leading-tight text-center">Online<br />Service</span>
      </a>
    </div>
  );
}

function Flag({ iso }: { iso: string }) {
  return <img src={`https://flagcdn.com/w40/${iso}.png`} alt="" width={24} height={16} loading="lazy" className="h-4 w-6 rounded-sm object-cover shadow-sm" />;
}
