import { ar } from "@/lib/arabic";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import press from "@/assets/home-press.jpg";
import cnc from "@/assets/home-cnc.jpg";
import robot from "@/assets/home-robot.jpg";
import excavator from "@/assets/home-excavator.jpg";
import conveyor from "@/assets/home-conveyor.jpg";
import certificateOne from "@/assets/valnix-certificate-1.asset.json";
import certificateTwo from "@/assets/valnix-certificate-2.asset.json";

const PHOTOS = [
  { src: press, alt: "Hydraulic press shaping metal" },
  { src: cnc, alt: "CNC milling machine cutting a precision part" },
  { src: robot, alt: "Industrial robot arm assembling vehicle components" },
  { src: excavator, alt: "Excavator working at a construction site" },
  { src: conveyor, alt: "Conveyor belt transporting packaged goods" },
];
const PHOTO_SETS = [
  [PHOTOS[0], PHOTOS[1], PHOTOS[2], PHOTOS[3], PHOTOS[4]],
  [PHOTOS[2], PHOTOS[3], PHOTOS[4], PHOTOS[0], PHOTOS[1]],
  [PHOTOS[4], PHOTOS[0], PHOTOS[3], PHOTOS[1], PHOTOS[2]],
];
const CERTIFICATES = [certificateOne, certificateTwo];
const SLIDE_COUNT = PHOTO_SETS.length + CERTIFICATES.length;

export function CompanyPhotoSlider({ collage = false }: { collage?: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDE_COUNT), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className={`relative h-[246px] w-full overflow-hidden ${collage ? "home-photo-collage" : ""}`}>
      {ar(PHOTO_SETS.map((set, idx) => (
        <div
          key={idx}
          className={`grid grid-cols-3 gap-0.5 transition-opacity duration-700 motion-reduce:transition-none ${
            idx === i ? "opacity-100 absolute inset-0" : "opacity-0 absolute inset-0 pointer-events-none"
          }`}
        >
          {ar(set.map((photo, j) => (
            <div key={j} className="aspect-square overflow-hidden bg-muted">
              <img src={photo.src} alt={ar(photo.alt)} className="h-full w-full object-cover" loading={idx === 0 ? "eager" : "lazy"} width={1024} height={768} />
            </div>
          )))}
        </div>
      )))}
      {CERTIFICATES.map((certificate, idx) => (
        <a key={certificate.asset_id} href={certificate.url} target="_blank" rel="noopener noreferrer"
          aria-hidden={i !== PHOTO_SETS.length + idx} tabIndex={i === PHOTO_SETS.length + idx ? 0 : -1}
          className={`absolute inset-0 flex flex-col bg-card transition-opacity duration-700 motion-reduce:transition-none ${i === PHOTO_SETS.length + idx ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
          <img src={certificate.url} alt={ar(`Supplied certificate ${idx + 1}`)} className="h-[200px] w-full object-contain" loading="lazy" />
          <p className="px-3 pt-1 text-center text-xs font-semibold text-card-foreground">{ar("Supplied document · Not independently verified")}</p>
        </a>
      ))}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
        {ar(Array.from({ length: SLIDE_COUNT }, (_, idx) => (
          <Button
            variant="ghost"
            key={idx}
            onClick={() => setI(idx)}
            aria-label={ar(`Photo set ${idx + 1}`)}
            aria-pressed={idx === i}
            className={`h-2 min-h-0 p-0 rounded-full transition-all ${idx === i ? "w-5 bg-card hover:bg-card" : "w-2 bg-card/60 hover:bg-card"}`}
          />
        )))}
      </div>
    </div>
  );
}
