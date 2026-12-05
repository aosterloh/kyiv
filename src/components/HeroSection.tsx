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
