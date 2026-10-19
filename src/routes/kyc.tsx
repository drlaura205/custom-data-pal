import { ar } from "@/lib/arabic";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthGate } from "@/components/AuthGate";
import { Button } from "@/components/ui/button";
import { ChevronLeft, IdCard } from "@/components/PhotoIcons";
import { loadPersonalDetails, savePersonalDetails, personalDetailsSchema, type PersonalDetails } from "@/lib/personal-details";

export const Route = createFileRoute("/kyc")({
  head: () => ({ meta: [
    { title: ar("Valnix | KYC Personal Details") },
    { name: "description", content: "Save your Valnix personal details securely in your employee account." },
    { property: "og:title", content: ar("Valnix | KYC Personal Details") },
    { property: "og:description", content: "Your personal details and contact information at Valnix." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: () => <AuthGate><Kyc /></AuthGate>,
});

function Kyc() {
  const nav = useNavigate();
  const [details, setDetails] = useState<PersonalDetails>({ fullName: "", identificationDocument: "National ID", identificationNumber: "", country: "", dateOfBirth: "" });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => {
    let active = true;
    loadPersonalDetails().then(saved => { if (active) { setDetails(saved.details); setSubmitted(saved.submitted); } })
      .catch(error => { if (active) setLoadError(error instanceof Error ? error.message : "Could not load personal details"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = personalDetailsSchema.safeParse(details);
    if (!parsed.success) { toast.error(ar(parsed.error.issues[0]?.message ?? "Check your details")); return; }
    setBusy(true);
    try { const saved = await savePersonalDetails(parsed.data); setDetails(saved.details); setSubmitted(saved.submitted); toast.success(ar("Personal details saved")); }
    catch (error) { toast.error(ar(error instanceof Error ? error.message : "Could not save your details")); }
    finally { setBusy(false); }
  }
  const countries = typeof Intl.DisplayNames === "function" ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
  const countryOptions = "AR AU BD BE BO BR CA CH CL CN CO DE DK EC EG ES FI FR GB ID IN IT JP KE KR MA MX MY NG NL NO NZ PE PH PK PL PT PY RU SA SE SG SY TH TR UA US UY VE VN ZA AE".split(" ")
    .map(code => ({ code, name: countries?.of(code) ?? code })).sort((a,b) => a.name.localeCompare(b.name));
  return <main className="mx-auto min-h-screen max-w-md bg-background">
    <header className="relative flex h-20 items-center justify-center border-b border-border bg-card">
      <Button variant="ghost" size="icon" aria-label={ar("Back to profile")} onClick={() => nav({ to: "/account" })} className="absolute left-3"><ChevronLeft /></Button>
      <h1 className="text-lg font-bold">{ar("KYC · Personal details")}</h1>
    </header>
    <div className="px-5 py-7">
      <div className="mb-6 flex items-center gap-4"><IdCard size={48} /><div><h2 className="font-semibold">{ar("Personal information")}</h2><p className="text-sm text-muted-foreground">{ar(submitted ? "Details saved · Identity not verified" : "Identity not verified")}</p></div></div>
      {ar(loading ? <p role="status">{ar("Loading personal details…")}</p> : loadError ? <p role="alert" className="text-destructive">{ar(loadError)}</p> :
        <form onSubmit={submit} className="space-y-5">
          {ar(([{ key: "fullName", label: "Full name", type: "text", auto: "name", max: 80 }, { key: "dateOfBirth", label: "Date of birth", type: "date", auto: "bday", max: undefined }] as const).map(field =>
            <label key={field.key} className="block text-sm font-semibold">{ar(field.label)}<input required type={field.type} autoComplete={field.auto} maxLength={field.max} value={details[field.key]} onChange={e => setDetails(prev => ({ ...prev, [field.key]: e.target.value }))} className="mt-2 block h-12 w-full rounded-lg border border-input bg-card px-3 font-normal outline-none focus:ring-2 focus:ring-ring" /></label>))}
          <label className="block text-sm font-semibold">{ar("Country")}<select aria-label={ar("Country")} required value={details.country} onChange={e => setDetails(prev => ({ ...prev, country: e.target.value }))} className="mt-2 block h-12 w-full rounded-lg border border-input bg-card px-3 font-normal"><option value="">{ar("Select country")}</option>{ar(countryOptions.map(c => <option key={c.code} value={c.name}>{ar(c.name)}</option>))}{ar(details.country && !countryOptions.some(c => c.name === details.country) && <option value={details.country}>{details.country}</option>)}</select></label>
          <label className="block text-sm font-semibold">{ar("Identification document")}<select aria-label={ar("Identification document")} required value={details.identificationDocument} onChange={e => { const parsed = personalDetailsSchema.shape.identificationDocument.safeParse(e.target.value); if (parsed.success) setDetails(prev => ({ ...prev, identificationDocument: parsed.data })); }} className="mt-2 block h-12 w-full rounded-lg border border-input bg-card px-3 font-normal"><option value="">{ar("Select document")}</option>{ar(["National ID", "Passport", "Driver's license", "Residence permit"].map(document => <option key={document} value={document}>{ar(document)}</option>))}</select></label>
          <label className="block text-sm font-semibold">{ar("Identification number")}<input required type="text" autoComplete="off" maxLength={50} value={details.identificationNumber} onChange={e => setDetails(prev => ({ ...prev, identificationNumber: e.target.value }))} className="mt-2 block h-12 w-full rounded-lg border border-input bg-card px-3 font-normal outline-none focus:ring-2 focus:ring-ring" /></label>
          <Button type="submit" disabled={busy} className="h-12 w-full">{ar(busy ? "Saving…" : "Save personal details")}</Button>
        </form>)}
    </div>
  </main>;
}