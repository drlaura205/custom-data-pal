import { ar } from "@/lib/arabic";
import { Outlet, ClientOnly, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { AppProvider } from "@/context/AppContext";
import { AdminProvider } from "@/context/AdminContext";
import { LanguageProvider, useLang } from "@/context/LanguageContext";
import { AppBackdrop } from "@/components/AppBackdrop";
import { ThemeProvider } from "@/context/ThemeContext";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{ar("Page not found")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{ar("The page you're looking for doesn't exist or has been moved.")}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >{ar("Go home")}</Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#290D24" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: ar("Valnix") },
      { name: "mobile-web-app-capable", content: "yes" },
      { title: ar("Valnix | Partner Ecosystem") },
      { name: "description", content: "Valnix is an industrial work and partner earnings company. Complete daily work, grow your team and earn rewards." },
      { name: "author", content: ar("Valnix") },
      { property: "og:site_name", content: ar("Valnix") },
      { property: "og:title", content: ar("Valnix | Partner Ecosystem") },
      { property: "og:description", content: "Valnix is an industrial work and partner earnings company. Complete daily work, grow your team and earn rewards." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: ar("Valnix | Partner Ecosystem") },
      { name: "twitter:description", content: "Valnix is an industrial work and partner earnings company. Complete daily work, grow your team and earn rewards." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@400;500;600;700;800&family=Noto+Sans+Arabic:wght@400;500;600;700;800&family=Noto+Sans+Thai:wght@400;500;600;700;800&display=swap" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "icon", type: "image/png", sizes: "64x64", href: "/favicon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <head>
        <HeadContent />
      </head>
      <body>
        {ar(children)}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <LanguageProvider>
      <ThemeProvider>
      <AppProvider>
        <AdminProvider>
          <AppBackdrop />
          <LanguageContent />
          <Toaster position="top-center" richColors />
        </AdminProvider>
      </AppProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

function LanguageContent() {
  const { lang } = useLang();
  return <div className="app-route"><ClientOnly fallback={null}><Outlet key={lang} /></ClientOnly></div>;
}
