"use client";

import { useState } from "react";
import { Check, Copy, HeartHandshake, Mail, Phone, Quote } from "lucide-react";
import { ImpressumModal } from "./ImpressumModal";

const IBAN = "DE76 7102 2182 0035 0799 39";

const TESTIMONIALS = [
  {
    quote:
      "Für unsere Schülerinnen und Schüler in Kyiv sind die Weihnachtspakete aus München jedes Jahr ein unvergessliches Erlebnis. So viele freudestrahlende Kinder sehen wir selten! Mich beeindruckt vor allem, dass Ihr die Päckchen persönlich bringt und verteilt!",
    author: "Olena Tkatschuk",
    role: "Schulleiterin, Lyzeum No. 239, Kyiv",
    accent: "primary",
  },
  {
    quote:
      "Die Organisation und die Kommunikation liefen perfekt und die Idee, anhand des Geschenkpapiers nachverfolgen zu können, an wen das Paket verschenkt wurde, finden wir genial! Wir bekamen sogar Post aus der Ukraine, was uns sehr gefreut und gerührt hat.",
    author: "Ingrid Kafenda",
    role: "Rektorin, Grundschule an der Blutenburgstraße München",
    accent: "secondary",
  },
  {
    quote:
      "Die Aktion ist einfach toll! Unsere Schule hat bereits 2025 mit großer Begeisterung teilgenommen. Wir freuen uns, auch in diesem Jahr wieder viele Geschenke zu packen!",
    author: "Stefanie Stöckle",
    role: "Rektorin, Grundschule an der Werdenfelsstraße München",
    accent: "primary",
  },
  {
    quote:
      "An unserer Grundschule hat sie Kinder und Erwachsene gleichermaßen begeistert! Kinder schenken Kindern Freude, zeigen Solidarität und erleben, dass ihr eigenes Handeln etwas bewirken kann.",
    author: "Stefanie Nägerl",
    role: "Rektorin, Grundschule an der Forellenstraße München",
    accent: "secondary",
  },
];

export function ProjectStory() {
  const [copied, setCopied] = useState(false);

  const copyIban = async () => {
    try {
      await navigator.clipboard.writeText(IBAN);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="border-t border-[var(--border-color)] bg-[var(--bg-surface)]">
      {/* About & Testimonials */}
      <section id="projekt" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Über „Päckchen mit Herz – München für Kyiv“
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            Angefangen hat alles 2024 mit rund 120 Päckchen, die der Münchner
            Journalist Michael Watzke persönlich an eine Grundschule in Kyiv
            brachte. 2025 waren es bereits 2.200 Pakete – und 2026 packen
            Schülerinnen und Schüler von rund 45 Münchner Schulen etwa{" "}
            <strong>5.500 Weihnachtspäckchen</strong> (jeweils mit Stofftier,
            Buntstiften oder kleinem Spiel, Süßigkeiten und einem persönlichen
            Weihnachtsbrief). Ehrenamtliche Helfer bringen die Päckchen im
            Advent persönlich in unsere Partnerstadt Kyiv.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.author}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-6 shadow-xs"
            >
              <div>
                <Quote
                  className="h-7 w-7 opacity-60"
                  style={{
                    color:
                      t.accent === "primary"
                        ? "var(--accent-text)"
                        : "var(--accent-secondary)",
                  }}
                />
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-primary)]">
                  „{t.quote}“
                </p>
              </div>
              <div className="mt-5 border-t border-[var(--border-color)] pt-3">
                <div className="text-sm font-bold text-[var(--text-primary)]">
                  {t.author}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {t.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Donation & Contact */}
      <section
        id="spenden"
        className="border-t border-[var(--border-color)] bg-[var(--bg-page)]"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Donation Card */}
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: "var(--accent-primary-soft)",
                    color: "var(--accent-text)",
                  }}
                >
                  <HeartHandshake className="h-5 w-5" />
                </span>
                <h3 className="text-xl font-bold text-[var(--text-primary)]">
                  Spenden für Generatoren &amp; Licht
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                Unterstützt von der Hilfsorganisation{" "}
                <strong>Athletes for Ukraine e.V.</strong> Mit jeder Spende
                kann das Team zusätzlich Generatoren und Akku-Baustrahler für
                die Schulen und Luftschutzkeller in Kyiv mitnehmen.
              </p>

              <div className="mt-5 rounded-xl bg-[var(--bg-subtle)] p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Spendenkonto · UniCredit Bank Traunstein
                </div>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                  <code className="text-base font-bold text-[var(--text-primary)]">
                    {IBAN}
                  </code>
                  <button
                    type="button"
                    onClick={copyIban}
                    className="btn-ua-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-xs"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Kopiert
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        IBAN kopieren
                      </>
                    )}
                  </button>
                </div>
                <div className="mt-2 text-xs text-[var(--text-secondary)]">
                  Kennwort: <strong>Weihnachtspakete München-Kyiv</strong> ·{" "}
                  <a
                    href="https://www.athletes-for-ukraine.org"
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:opacity-80"
                    style={{ color: "var(--accent-text)" }}
                  >
                    www.athletes-for-ukraine.org
                  </a>
                </div>
              </div>
            </div>

            {/* Contact Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-8">
              <div>
                <h3 className="text-xl font-bold text-[var(--text-primary)]">
                  Kontakt &amp; Organisation
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Ehrenamtliche Initiative aus München:
                  <br />
                  <strong className="text-[var(--text-primary)]">
                    Michael Watzke, Lutz Dombdera &amp; Thomas Mester
                  </strong>
                </p>

                <div className="mt-5 space-y-2.5 text-sm">
                  <a
                    href="tel:+491715311720"
                    className="flex items-center gap-2.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    <Phone className="h-4 w-4" />
                    <span>+49 171 5311 720</span>
                  </a>
                  <a
                    href="mailto:mcwatzke@aol.com"
                    className="flex items-center gap-2.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    <Mail className="h-4 w-4" />
                    <span>mcwatzke@aol.com</span>
                  </a>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-4 text-xs text-[var(--text-secondary)]">
                <span>
                  © {new Date().getFullYear()} Päckchen mit Herz – München für
                  Kyiv.
                </span>
                <ImpressumModal />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
