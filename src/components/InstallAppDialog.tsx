import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Smartphone, Apple, Download, Share, Plus, ArrowLeft } from "@/components/PhotoIcons";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallAppDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [platform, setPlatform] = useState<null | "android" | "ios">(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setInstalled(true));
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    if (!open) setPlatform(null);
  }, [open]);

  const triggerInstall = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setDeferred(null);
  };

  // Auto-fire Chrome's native install prompt the moment the user picks Android
  useEffect(() => {
    if (platform === "android" && deferred && !installed) {
      triggerInstall();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platform, deferred]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader className="items-center text-center">
          <img src="/app-icon-192.png" alt={ar("Valnix app")} width={64} height={64} className="rounded-2xl shadow-lg" />
          <DialogTitle className="mt-2">{ar(platform ? "Install Valnix App" : "Choose Platform")}</DialogTitle>
          <DialogDescription>
            {ar(platform
              ? "Follow the steps below to add Valnix to your home screen."
              : "Select your device type to start the install.")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pt-2">
          {ar(!platform && (
            <div className="grid grid-cols-2 gap-3">
              <Button variant="ghost"
                onClick={() => setPlatform("android")}
                className="flex flex-col items-center gap-2 rounded-2xl border border-border p-5 active:scale-95 transition hover:bg-background"
              >
                <Smartphone size={32} className="text-primary" />
                <span className="text-sm font-semibold text-foreground">{ar("Android")}</span>
              </Button>
              <Button variant="ghost"
                onClick={() => setPlatform("ios")}
                className="flex flex-col items-center gap-2 rounded-2xl border border-border p-5 active:scale-95 transition hover:bg-background"
              >
                <Apple size={32} className="text-foreground" />
                <span className="text-sm font-semibold text-foreground">{ar("iPhone / iPad")}</span>
              </Button>
            </div>
          ))}

          {ar(platform === "android" && (
            <div className="rounded-xl border border-border p-4">
              {ar(installed ? (
                <p className="text-sm text-primary text-center">{ar("App installed successfully!")}</p>
              ) : deferred ? (
                <Button variant="ghost"
                  onClick={triggerInstall}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground active:scale-95"
                >
                  <Download size={16} />{ar("Install App")}</Button>
              ) : (
                <>
                  <p className="text-sm text-foreground text-center font-medium">{ar("Manual Install")}</p>
                  <ol className="mt-2 space-y-1 text-xs text-foreground">
                    <li>{ar("Open this site in")}<b>{ar("Chrome")}</b>.</li>
                    <li>{ar("Tap the")}<b>⋮</b>{ar("menu (top right).")}</li>
                    <li>{ar("Choose")}<b>{ar("“Install app”")}</b>{ar("or")}<b>{ar("“Add to Home screen”")}</b>.</li>
                  </ol>
                </>
              ))}
              <Button variant="ghost"
                onClick={() => setPlatform(null)}
                className="mt-3 flex w-full items-center justify-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft size={14} />{ar("Back")}</Button>
            </div>
          ))}

          {ar(platform === "ios" && (
            <div className="rounded-xl border border-border p-4">
              <ol className="space-y-2 text-sm text-foreground">
                <li className="flex items-start gap-2">
                  <span className="font-bold">1.</span>
                  <span>{ar("Open this page in")}<b>{ar("Safari")}</b>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">2.</span>
                  <span>{ar("Tap the")}<Share size={14} className="inline align-text-bottom" /> <b>{ar("Share")}</b>{ar("button.")}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">3.</span>
                  <span>{ar("Choose")}<Plus size={14} className="inline align-text-bottom" /> <b>{ar("Add to Home Screen")}</b>.</span>
                </li>
              </ol>
              <Button variant="ghost"
                onClick={() => setPlatform(null)}
                className="mt-4 flex w-full items-center justify-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft size={14} />{ar("Back")}</Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
