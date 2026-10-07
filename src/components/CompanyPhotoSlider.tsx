import { ar } from "@/lib/arabic";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import press from "@/assets/home-press.jpg";
import cnc from "@/assets/home-cnc.jpg";
import robot from "@/assets/home-robot.jpg";
import excavator from "@/assets/home-excavator.jpg";
import conveyor from "@/assets/home-conveyor.jpg";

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

export function CompanyPhotoSlider({ collage = false }: { collage?: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % PHOTO_SETS.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className={`relative w-full overflow-hidden ${collage ? "home-photo-collage" : ""}`}>
      {ar(PHOTO_SETS.map((set, idx) => (
        <div
          key={idx}
          className={`grid grid-cols-3 gap-0.5 transition-opacity duration-700 motion-reduce:transition-none ${
            idx === i ? "opacity-100 relative" : "opacity-0 absolute inset-0"
          }`}
        >
          {ar(set.map((photo, j) => (
            <div key={j} className="aspect-square overflow-hidden bg-muted">
              <img src={photo.src} alt={ar(photo.alt)} className="h-full w-full object-cover" loading={idx === 0 ? "eager" : "lazy"} width={1024} height={768} />
            </div>
          )))}
        </div>
      )))}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
        {ar(PHOTO_SETS.map((_, idx) => (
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
