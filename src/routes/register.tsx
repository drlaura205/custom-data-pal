import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useLang } from "@/context/LanguageContext";
import { LanguageMenu } from "@/components/LanguageMenu";
import { checkInviteCode } from "@/lib/invite.functions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ChevronLeft, Smartphone, Lock, ShieldCheck, Heart, Headphones } from "lucide-react";
import bg from "@/assets/asm-login-bg.jpg";
import logo from "@/assets/gic-logo.png";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [
    { title: "GIC | Registration" },
    { name: "description", content: "GIC registration: access your employee account, tasks and earnings." },
    { property: "og:title", content: "GIC | Registration" },
    { property: "og:description", content: "GIC registration: access your employee account, tasks and earnings." },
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

  const countries: { code: string; name: string; flag: string }[] = [
    { code: "+591", name: "Bolivia", flag: "🇧🇴" },
    { code: "+1", name: "USA / Canada", flag: "🇺🇸" },
    { code: "+44", name: "United Kingdom", flag: "🇬🇧" },
    { code: "+33", name: "France", flag: "🇫🇷" },
    { code: "+49", name: "Germany", flag: "🇩🇪" },
    { code: "+34", name: "Spain", flag: "🇪🇸" },
    { code: "+39", name: "Italy", flag: "🇮🇹" },
    { code: "+351", name: "Portugal", flag: "🇵🇹" },
    { code: "+55", name: "Brazil", flag: "🇧🇷" },
    { code: "+52", name: "Mexico", flag: "🇲🇽" },
    { code: "+54", name: "Argentina", flag: "🇦🇷" },
    { code: "+56", name: "Chile", flag: "🇨🇱" },
    { code: "+57", name: "Colombia", flag: "🇨🇴" },
    { code: "+58", name: "Venezuela", flag: "🇻🇪" },
    { code: "+51", name: "Peru", flag: "🇵🇪" },
    { code: "+593", name: "Ecuador", flag: "🇪🇨" },
    { code: "+595", name: "Paraguay", flag: "🇵🇾" },
    { code: "+598", name: "Uruguay", flag: "🇺🇾" },
    { code: "+91", name: "India", flag: "🇮🇳" },
    { code: "+86", name: "China", flag: "🇨🇳" },
    { code: "+81", name: "Japan", flag: "🇯🇵" },
    { code: "+82", name: "South Korea", flag: "🇰🇷" },
    { code: "+62", name: "Indonesia", flag: "🇮🇩" },
    { code: "+63", name: "Philippines", flag: "🇵🇭" },
    { code: "+60", name: "Malaysia", flag: "🇲🇾" },
    { code: "+65", name: "Singapore", flag: "🇸🇬" },
    { code: "+66", name: "Thailand", flag: "🇹🇭" },
    { code: "+84", name: "Vietnam", flag: "🇻🇳" },
    { code: "+92", name: "Pakistan", flag: "🇵🇰" },
    { code: "+880", name: "Bangladesh", flag: "🇧🇩" },
    { code: "+971", name: "UAE", flag: "🇦🇪" },
    { code: "+966", name: "Saudi Arabia", flag: "🇸🇦" },
    { code: "+90", name: "Turkey", flag: "🇹🇷" },
    { code: "+20", name: "Egypt", flag: "🇪🇬" },
    { code: "+27", name: "South Africa", flag: "🇿🇦" },
    { code: "+234", name: "Nigeria", flag: "🇳🇬" },
    { code: "+254", name: "Kenya", flag: "🇰🇪" },
    { code: "+212", name: "Morocco", flag: "🇲🇦" },
    { code: "+7", name: "Russia", flag: "🇷🇺" },
    { code: "+380", name: "Ukraine", flag: "🇺🇦" },
    { code: "+48", name: "Poland", flag: "🇵🇱" },
    { code: "+31", name: "Netherlands", flag: "🇳🇱" },
    { code: "+32", name: "Belgium", flag: "🇧🇪" },
    { code: "+41", name: "Switzerland", flag: "🇨🇭" },
    { code: "+46", name: "Sweden", flag: "🇸🇪" },
    { code: "+47", name: "Norway", flag: "🇳🇴" },
    { code: "+45", name: "Denmark", flag: "🇩🇰" },
    { code: "+358", name: "Finland", flag: "🇫🇮" },
    { code: "+61", name: "Australia", flag: "🇦🇺" },
    { code: "+64", name: "New Zealand", flag: "🇳🇿" },
  ];

  const captcha = useMemo(() => String(Math.floor(1000 + Math.random() * 9000)), []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const c = new URLSearchParams(window.location.search).get("code");
    if (c) setCode(c);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    const r = await register({ phone, password, invitationCode: code.trim() });
    if (!r.ok) { setBusy(false); return toast.error(r.msg); }
    const l = await login(phone, password);
    setBusy(false);
    if (l.ok) { toast.success("Account created!"); nav({ to: "/home" }); }
    else { toast.success("Account created. Please log in."); nav({ to: "/login" }); }
  };

  return (
    <div className="relative mx-auto min-h-screen w-full max-w-md overflow-hidden">
      <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-sky-400/30 via-sky-400/20 to-sky-500/40" />

      <div className="relative z-10 flex min-h-screen flex-col px-6 pt-4 pb-10">
        <div className="flex items-center justify-between">
          <Link to="/login" className="p-2 -ml-2 text-slate-800/80">
            <ChevronLeft size={26} />
          </Link>
          <LanguageMenu />
        </div>

        <img src={logo} alt="GIC" className="mt-6 mx-auto h-20 object-contain" />

        <form onSubmit={submit} className="mt-10 space-y-3">
          <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 shadow-sm">
            <Smartphone size={20} className="text-sky-500 ml-2" />
            <Select value={dialCode} onValueChange={setDialCode}>
              <SelectTrigger className="w-[110px] h-10 border-0 shadow-none focus:ring-0 bg-transparent px-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {countries.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    <span className="mr-1">{c.flag}</span> {c.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="h-4 w-px bg-slate-200" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("phone_ph")}
              className="w-full bg-transparent text-base outline-none placeholder:text-slate-500 py-2" />
          </div>

          <div className="flex items-center gap-3 rounded-full bg-white px-5 py-4 shadow-sm">
            <Lock size={20} className="text-slate-700" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("password_ph")}
              className="w-full bg-transparent text-base outline-none placeholder:text-slate-500" />
          </div>

          <div className="flex items-center gap-3 rounded-full bg-white px-5 py-4 shadow-sm">
            <Lock size={20} className="text-slate-700" />
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={t("confirm_ph")}
              className="w-full bg-transparent text-base outline-none placeholder:text-slate-500" />
          </div>

          <div className="flex items-center gap-3 rounded-full bg-white px-5 py-4 shadow-sm">
            <ShieldCheck size={20} className="text-sky-500" />
            <input value={verify} onChange={(e) => setVerify(e.target.value)} placeholder={t("captcha_ph")}
              className="w-full bg-transparent text-base outline-none placeholder:text-slate-500" />
            <span className="text-slate-700 font-medium tracking-widest">{captcha}</span>
          </div>

          <div className="flex items-center gap-3 rounded-full bg-white px-5 py-4 shadow-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-100">
              <Heart size={14} className="text-rose-400 fill-rose-400" />
            </span>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("invite_ph")}
              className="w-full bg-transparent text-base outline-none placeholder:text-slate-500" />
          </div>

          <button type="submit" disabled={busy}
            className="mt-4 w-full rounded-full bg-sky-400 py-4 text-lg font-medium text-white shadow-md active:scale-[0.99] transition disabled:opacity-60">
            {busy ? t("creating") : t("register_now")}
          </button>

          <button type="button"
            className="w-full rounded-full bg-white py-4 text-lg font-medium text-slate-800 shadow-md">
            {t("download_app")}
          </button>

          <p className="pt-2 text-sm text-white">
            {t("have_account")}{" "}
            <Link to="/login" className="text-blue-700 font-medium">{t("login")}</Link>
          </p>
        </form>

        <div className="flex-1" />
      </div>

      <a
        href="https://t.me/globalsuuport2"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-4 z-20 flex flex-col items-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-500 shadow-lg">
          <Headphones className="text-white" size={26} />
        </div>
        <span className="mt-1 text-xs font-bold text-slate-900 leading-tight text-center">Online<br />Service</span>
      </a>
    </div>
  );
}
