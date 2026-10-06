import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

// Group/event photo sets - each "slide" is a 3x2 grid of 6 photos
const PHOTO_SETS: string[][] = [
  [
    "/__l5e/assets-v1/4907dd04-8c3e-4549-a681-5e2aff3c3101/valnix-event-0.jpg",
    "/__l5e/assets-v1/d0e4d730-91b0-445d-85a3-e63a014f2641/valnix-event-1.jpg",
    "/__l5e/assets-v1/f27f4757-b27f-4b59-b0b0-6728acf4c2c8/valnix-event-2.jpg",
    "/__l5e/assets-v1/7b9d0655-aea4-49b5-8f97-6a9715a0f83c/valnix-event-3.jpg",
    "/__l5e/assets-v1/3e7073d9-204f-4dff-9c67-9e89d791fcf5/valnix-event-4.jpg",
    "/__l5e/assets-v1/d48d24d4-7eb6-4940-91aa-b9f3aa8f187b/valnix-event-5.jpg",
  ],
  [
    "/__l5e/assets-v1/e773295f-9193-4aae-9d7e-3a855018c0d9/valnix-event-6.jpg",
    "/__l5e/assets-v1/dffe7aef-6f16-4582-bd39-c19ddcf42d39/valnix-event-7.jpg",
    "/__l5e/assets-v1/3be5aa25-bb92-4ed5-ba01-615abbd8ec2e/valnix-event-8.jpg",
    "/__l5e/assets-v1/3776599a-ac22-4893-9b11-b94d04afce2d/valnix-event-9.jpg",
    "/__l5e/assets-v1/536e3912-ad02-4d35-b8da-2e00eba5ff4f/valnix-event-10.jpg",
    "/__l5e/assets-v1/6a0daf03-a959-4b03-b7e1-e866914f8966/valnix-event-11.jpg",
  ],
  [
    "/__l5e/assets-v1/69c567a5-a5e2-448d-89e6-962918493771/valnix-event-12.jpg",
    "/__l5e/assets-v1/a4ceb581-a13c-45ba-a391-644b4bfcf9ec/valnix-event-13.jpg",
    "/__l5e/assets-v1/ea788e5e-aade-4801-bb4c-d09099ab4697/valnix-event-14.jpg",
    "/__l5e/assets-v1/d55bfe2a-2f5d-488f-8e30-3920dc3363eb/valnix-event-15.jpg",
    "/__l5e/assets-v1/542ad83a-f6f5-4e07-8ac1-2383e11b77b9/valnix-event-16.jpg",
    "/__l5e/assets-v1/db028d28-7fc5-4724-b8e5-8cc66c4f86c9/valnix-event-17.jpg",
  ],
];

export function CompanyPhotoSlider({ collage = false }: { collage?: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % PHOTO_SETS.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className={`relative w-full overflow-hidden ${collage ? "home-photo-collage" : ""}`}>
      {PHOTO_SETS.map((set, idx) => (
        <div
          key={idx}
          className={`grid grid-cols-3 gap-0.5 transition-opacity duration-700 motion-reduce:transition-none ${
            idx === i ? "opacity-100 relative" : "opacity-0 absolute inset-0"
          }`}
        >
          {set.slice(0, collage ? 5 : 6).map((src, j) => (
            <div key={j} className="aspect-square overflow-hidden bg-muted">
              <img src={src} alt="Company event" className="h-full w-full object-cover" loading="lazy" />
            </div>
          ))}
        </div>
      ))}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
        {PHOTO_SETS.map((_, idx) => (
          <Button
            variant="ghost"
            key={idx}
            onClick={() => setI(idx)}
            aria-label={`Photo set ${idx + 1}`}
            aria-pressed={idx === i}
            className={`h-2 min-h-0 p-0 rounded-full transition-all ${idx === i ? "w-5 bg-card hover:bg-card" : "w-2 bg-card/60 hover:bg-card"}`}
          />
        ))}
      </div>
    </div>
  );
}
