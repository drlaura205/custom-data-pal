import { ar } from "@/lib/arabic";
import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/MobileShell";
import { PageHeader } from "@/components/PageHeader";
import logo from "@/assets/valnix-logo-3d-ribbon.png";
import canadaPhoto from "@/assets/company-canada.jpg";
import manufacturingPhoto from "@/assets/company-manufacturing.jpg";
import engineersPhoto from "@/assets/company-engineers.jpg";

export const Route = createFileRoute("/company-profile")({
  head: () => ({
    meta: [
      { title: ar("Company Profile — Valnix") },
      { name: "description", content: ar("Valnix — a Canada-based global investment and technology company.") },
      { property: "og:title", content: ar("Company Profile — Valnix") },
      { property: "og:description", content: ar("Valnix company profile and worldwide regional branches.") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <MobileShell>
      <CompanyProfile />
    </MobileShell>
  ),
});

const GALLERY = [
  { src: canadaPhoto, alt: "Canadian industrial campus" },
  { src: manufacturingPhoto, alt: "Industrial manufacturing floor" },
  { src: engineersPhoto, alt: "Engineering team at work" },
];
const EVENT_PHOTOS = [GALLERY[1], GALLERY[2], GALLERY[0]];

const BRANCHES = [
  { city: "London", country: "UK", flag: "🇬🇧" },
  { city: "Berlin", country: "Germany", flag: "🇩🇪" },
  { city: "New York", country: "USA", flag: "🇺🇸" },
  { city: "Toronto", country: "Canada", flag: "🇨🇦" },
  { city: "São Paulo", country: "Brazil", flag: "🇧🇷" },
  { city: "Dubai", country: "UAE", flag: "🇦🇪" },
  { city: "Singapore", country: "Singapore", flag: "🇸🇬" },
  { city: "Tokyo", country: "Japan", flag: "🇯🇵" },
  { city: "Sydney", country: "Australia", flag: "🇦🇺" },
  { city: "Cape Town", country: "South Africa", flag: "🇿🇦" },
  { city: "Lagos", country: "Nigeria", flag: "🇳🇬" },
  { city: "Mumbai", country: "India", flag: "🇮🇳" },
  { city: "Shanghai", country: "China", flag: "🇨🇳" },
  { city: "Seoul", country: "South Korea", flag: "🇰🇷" },
];

function CompanyProfile() {
  return (
    <div className="pb-8 bg-card">
      <PageHeader title={ar("Company Profile")} back="/home" gradient={false} />

      {/* Top gallery 3x2 */}
      <div className="grid grid-cols-3 gap-0.5">
        {ar(GALLERY.map((photo, i) => (
          <div key={i} className="aspect-square overflow-hidden bg-secondary">
            <img src={photo.src} alt={ar(photo.alt)} width={1440} height={960} className="h-full w-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
          </div>
        )))}
      </div>

      {/* Body on blue gradient */}
      <div className="bg-gradient-to-b from-primary via-secondary to-secondary px-3 pt-5 pb-6 space-y-4">
        {/* 01 — About us hero */}
        <section className="rounded-2xl bg-secondary p-5 shadow-card">
          <div className="flex flex-col items-center">
            <img src={logo} alt={ar("Valnix")} width={1024} height={1024} className="h-24 w-24 object-contain" />
            <div className="mt-2 -skew-x-12 bg-primary/80 px-8 py-1.5">
              <p className="skew-x-12 text-primary-foreground text-xl font-bold tracking-normal">{ar("About us")}</p>
            </div>
          </div>

          <div className="mt-5 rounded-lg bg-background/80 p-4">
            <div className="flex items-start gap-2">
              <Badge n="01" color="bg-primary" />
              <div>
                <p className="font-bold text-foreground">{ar("Valnix")}</p>
                <p className="mt-1 text-sm text-foreground leading-relaxed">{ar("Founded in 2016, Valnix is headquartered in Canada, with regional branches across North America, South America, Europe, Asia, Africa, and Oceania.")}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2 text-center">
              {ar(BRANCHES.map((b) => (
                <div key={b.city} className="flex min-w-[4.5rem] flex-col items-center">
                  <span className="text-2xl">{ar(b.flag)}</span>
                  <span className="mt-1 text-[10px] font-semibold text-foreground leading-tight">{ar(b.city)}</span>
                  <span className="text-[9px] font-bold text-foreground">{ar(b.country)}</span>
                </div>
              )))}
            </div>
          </div>
        </section>

        {/* 02 */}
        <section className="rounded-2xl bg-secondary p-4 shadow-card relative">
          <Badge n="02" color="bg-destructive" className="absolute top-3 right-3" />
          <div className="flex gap-3 items-start">
            <img
              src={manufacturingPhoto} width={1440} height={960} loading="lazy"
              alt={ar("Industrial manufacturing floor")}
              className="w-28 h-32 object-cover rounded-md shrink-0"
            />
            <p className="text-sm text-foreground leading-relaxed pr-6">{ar("Valnix is a high-tech investment company leading the way in digital innovation and AI-driven trading. We have supported renowned global brands such as TikTok, YouTube, Foodpanda, Netflix, and Careem. We are also committed to fostering the next generation of internet pioneers through our startup support fund, providing financial and marketing expertise.")}</p>
          </div>
        </section>

        {/* 03 */}
        <section className="rounded-2xl bg-secondary p-4 shadow-card relative">
          <div className="flex gap-3 items-start">
            <div className="flex-1">
              <Badge n="03" color="bg-primary" />
              <p className="mt-2 text-sm text-foreground leading-relaxed">{ar("Valnix has partnered with iconic companies such as Angry Birds and Amazon, which have become global technology leaders. Our position in the sector allows us to collaborate closely with promising startups across fast-growing European markets.")}</p>
            </div>
            <img
              src={engineersPhoto} width={1440} height={960} loading="lazy"
              alt={ar("Engineering team at work")}
              className="w-28 h-28 object-cover rounded-md shrink-0"
            />
          </div>
        </section>

        {/* 04 */}
        <section className="rounded-2xl bg-secondary p-4 shadow-card relative">
          <Badge n="04" color="bg-primary" className="absolute top-3 right-3" />
          <div className="flex gap-3 items-start">
            <img
              src={canadaPhoto} width={1440} height={960} loading="lazy"
              alt={ar("Canadian industrial campus")}
              className="w-28 h-32 object-cover rounded-md shrink-0"
            />
            <p className="text-sm text-foreground leading-relaxed pr-6">{ar("Across Europe and beyond, where the digital sector is growing at an unprecedented pace, Valnix is proud to have contributed to the success of companies such as RapidTV, Spotify, and many others. By combining innovation and opportunity, Valnix continues to shape the region's digital landscape.")}</p>
          </div>
        </section>

        {/* 05 */}
        <section className="rounded-2xl bg-secondary p-4 shadow-card">
          <div className="flex gap-3 items-start">
            <div className="flex-1">
              <Badge n="05" color="bg-primary" />
              <p className="mt-2 text-sm text-foreground leading-relaxed">{ar("To further expand these benefits, Valnix launched its internal earning platform in 2019. The company has not only created new income opportunities throughout Europe but has also increased the income of its team members, further solidifying our mission to grow alongside emerging markets.")}</p>
            </div>
            <img
              src={engineersPhoto} width={1440} height={960} loading="lazy"
              alt={ar("Engineering team at work")}
              className="w-28 h-32 object-cover rounded-md shrink-0"
            />
          </div>
        </section>

        {/* 06 */}
        <section className="rounded-2xl bg-secondary p-4 shadow-card text-center">
          <div className="flex justify-center">
            <Badge n="06" color="bg-primary" />
          </div>
          <p className="mt-2 text-sm text-foreground leading-relaxed">{ar("At Valnix, our work contributes to the development of the European digital ecosystem. Together, we enable more people to enjoy the benefits of technology and create a smarter, more connected future.")}</p>
          <div className="mt-3 grid grid-cols-3 gap-1">
            {ar(EVENT_PHOTOS.map((photo, i) => (
              <div key={i} className="aspect-square overflow-hidden rounded-md bg-secondary">
                <img src={photo.src} alt={ar(photo.alt)} width={1440} height={960} className="h-full w-full object-cover" loading="lazy" />
              </div>
            )))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Badge({ n, color, className = "" }: { n: string; color: string; className?: string }) {
  return (
    <span
      className={`inline-flex h-7 w-7 items-center justify-center text-[11px] font-bold text-primary-foreground ${color} ${className}`}
      style={{ clipPath: "polygon(50% 0, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)" }}
    >
      {ar(n)}
    </span>
  );
}
