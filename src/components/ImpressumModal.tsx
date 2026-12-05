"use client";

import { useState } from "react";
import { X } from "lucide-react";

/**
 * Minimalist German Impressum link + JS-injected modal per § 5 DDG & § 18 Abs. 2 MStV.
 * Contact text is assembled on click via JS to reduce static HTML scraping while
 * remaining fully accessible text for visitors.
 */
export function ImpressumModal() {
  const [open, setOpen] = useState(false);

  const contact = open
    ? {
        name: ["Alex", "Osterloh"].join(" "),
        street: ["Erika-Mann-Strasse", "33"].join(" "),
        city: ["80636", "München,", "Deutschland"].join(" "),
        email: ["aosterloh+kyiv", "gmail.com"].join("@"),
      }
    : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="underline decoration-dotted underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
      >
        Impressum &amp; Datenschutz
      </button>

      {open && contact && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Impressum und Datenschutz"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 text-left shadow-xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Schließen"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Impressum
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Angaben gemäß § 5 DDG &amp; verantwortlich für den Inhalt nach §
              18 Abs. 2 MStV:
            </p>

            <div className="mt-4 space-y-1 text-sm text-[var(--text-primary)]">
              <p className="font-semibold">{contact.name}</p>
              <p>{contact.street}</p>
              <p>{contact.city}</p>
              <p className="pt-1">
                E-Mail:{" "}
                <a
                  href={`mailto:${contact.email}`}
                  className="underline"
                  style={{ color: "var(--accent-text)" }}
                >
                  {contact.email}
                </a>
              </p>
            </div>

            <div className="mt-5 border-t border-[var(--border-color)] pt-4">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Datenschutzhinweis (Zero-Tracking)
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                Diese Webseite verwendet weder Tracking-Cookies noch
                Analyse- oder Werbedienste Dritter. Gemerkte Fotos und die
                Design-Auswahl (Hell/Dunkel) werden ausschließlich lokal im
                Browser (<code>localStorage</code>) gespeichert und niemals an
                Dritte weitergegeben. Es werden lediglich technisch notwendige
                Server-Verbindungsdaten zur Auslieferung der Webseite
                verarbeitet.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
