import { ArrowDown, Gift, Heart, School, Sparkles } from "lucide-react";

interface HeroSectionProps {
  realPhotoCount: number;
}

export function HeroSection({ realPhotoCount }: HeroSectionProps) {
  return (
    <section
      className="relative overflow-hidden border-b border-[var(--border-color)] transition-colors duration-300"
      style={{
        background:
          "linear-gradient(180deg, var(--hero-gradient-top) 0%, var(--bg-page) 75%, var(--bg-page) 100%)",
      }}
    >
      {/* Subtle decorative accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full blur-3xl"
        style={{ backgroundColor: "var(--hero-glow-1)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full blur-3xl"
        style={{ backgroundColor: "var(--hero-glow-2)" }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <div
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)]/90 px-3.5 py-1 text-xs font-semibold shadow-xs backdrop-blur-sm"
            style={{ color: "var(--accent-text)" }}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#EAB308]" />
            <span>Von Kindern für Kinder · München ↔ Kyiv</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Weihnachtspäckchen für{" "}
            <span style={{ color: "var(--accent-text)" }}>
              Schulkinder in Kyiv
            </span>
          </h1>

          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Liebe Münchner Schülerinnen, Schüler, Eltern und Lehrkräfte: Hier
            könnt Ihr die Bilder der persönlichen Übergabe in Kyiv entdecken und
            vielleicht sogar <strong>„Euer“ Geschenkpapier</strong> in den
            Händen eines Grundschulkindes wiederfinden.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#galerie"
              className="btn-ua-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold shadow-md hover:shadow-lg"
            >
              <span>
                Fotos entdecken
                {realPhotoCount > 0 ? ` (${realPhotoCount})` : ""}
              </span>
              <ArrowDown className="h-4 w-4 text-[#FFD700]" />
            </a>
            <a
              href="#spenden"
              className="btn-ua-gold inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold shadow-xs"
            >
              <span>Spenden &amp; Helfen</span>
            </a>
            <a
              href="https://chat.whatsapp.com/IVaBbk8w2yHK3jzSRbvRY8?s=sh&p=i&iam=2"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#1ebe5d] hover:shadow-md"
            >
              <svg
                className="h-4 w-4 fill-current"
                viewBox="0 0 32 32"
                aria-hidden="true"
              >
                <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.2 28.8l6.58-1.72a12.75 12.75 0 0 0 6.22 1.61h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.72 12.72 0 0 0 16.004 3.2zm0 23.33h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-3.9 1.02 1.04-3.8-.25-.4a10.58 10.58 0 0 1-1.63-5.64c0-5.85 4.76-10.61 10.61-10.61 2.83 0 5.5 1.1 7.5 3.11a10.55 10.55 0 0 1 3.1 7.5c0 5.85-4.76 10.53-10.66 10.53zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.47.21 2.02.13.62-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z" />
              </svg>
              <span>WhatsApp-Gruppe beitreten</span>
            </a>
          </div>
        </div>

        {/* Impact Stats */}
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]/90 p-4 shadow-xs">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: "var(--accent-primary-soft)",
                color: "var(--accent-text)",
              }}
            >
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-[var(--text-primary)]">
                ~5.500 Päckchen
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Weihnachtsaktion 2026 (2.200 in 2025)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]/90 p-4 shadow-xs">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: "var(--accent-secondary-soft)",
                color: "var(--accent-secondary)",
              }}
            >
              <School className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-[var(--text-primary)]">
                ~45 Schulen
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Münchner Grundschulen packen mit an
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]/90 p-4 shadow-xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-[var(--text-primary)]">
                20–25 Schulen
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Persönliche Übergabe in Kyiv (Kl. 1–4)
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
