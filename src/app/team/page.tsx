import Link from "next/link";
import { ArrowLeft, Heart, Users } from "lucide-react";
import { Header } from "@/components/Header";
import { TeamGrid, TeamMember } from "@/components/TeamGrid";

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Michael Watzke",
    bio: "Michael Watzke ist Journalist und Korrespondent der Deutschen Welle in Süddeutschland sowie Initiator der privaten Weihnachtsgeschenkaktion für ukrainische Schulkinder. Er verantwortet maßgeblich die Organisation des Projekts und setzt sich dafür ein, Kindern im Kriegsalltag Freude, Hoffnung und ein Zeichen der Solidarität zu schenken.",
    image: "/team/team-3.jpg?v=2",
  },
  {
    name: "Thomas Mester",
    bio: "Thomas Mester ist Inside Sales Teamleiter bei Computacenter in München und engagiert sich seit 2025 aktiv für die Weihnachtsinitiative. Er mobilisiert Schulen, Unternehmen und freiwillige Helfer, koordiniert die Geschenkesammlung und beteiligt sich persönlich an der Verteilung in der Ukraine.",
    image: "/team/team-2.jpg",
  },
  {
    name: "Lutz Dombdera",
    bio: "Lutz Dombdera unterstützt die Münchner Weihnachtsinitiative insbesondere mit logistischer und materieller Hilfe. Durch die Bereitstellung von Geschenkkartons und Transportkapazitäten trägt er dazu bei, dass die Weihnachtspäckchen zuverlässig ihren Weg zu den Kindern in Kyiv finden.",
    image: "/team/team-4.jpg",
  },
  {
    name: "Richard Wudtke",
    bio: "Richard Wudtke ist IT-Entwickler und über die gemeinsame Leidenschaft für den Padelsport mit der Freundesgruppe verbunden. Als Teil der privaten Weihnachtsinitiative engagiert er sich dafür, Kindern in Kyiv mit persönlichen Geschenken Freude und ein Stück Normalität in schwierigen Zeiten zu schenken.",
    image: "/team/team-1.jpg",
  },
  {
    name: "Sepp Jund",
    bio: "Sepp Jund ist selbstständiger Schreinermeister und freut sich, in diesem Jahr Teil der Weihnachtsinitiative zu sein. Ihm ist es ein persönliches Anliegen, den Menschen in der Ukraine Mut zu machen und sie in ihrem Abwehrkampf zumindest mit einer kleinen Geste der Solidarität zu unterstützen.",
    image: "/team/team-5.jpg",
  },
  {
    name: "Nicole Üblacker",
    bio: "Nicole Üblacker ist seit 1986 selbstständige Grafikerin und bringt neben ihrer langjährigen kreativen Erfahrung auch viel Herzblut in die Weihnachtsinitiative ein. In diesem Jahr reist sie erstmals persönlich in die Ukraine, um den Grundschulkindern in Kyiv mit liebevoll zusammengestellten Geschenken Freude, Hoffnung und ein Zeichen der Solidarität zu schenken.",
    image: "/team/team-6.jpg",
  },
  {
    name: "Nelya Maier",
    bio: "Nelya Maier ist gebürtige Kyiverin und arbeitet seit 2020 als Lehrassistentin an der Balanschule. Da ihre Tochter Marina ebenfalls in Kyiv geboren wurde und sie durch ihre frühere Tätigkeit als Englischlehrerin noch viele persönliche Kontakte zu den dortigen Schulen pflegt, ist es ihr eine Herzensangelegenheit, bei der Weihnachtsinitiative persönlich dabei zu sein.",
    image: "/team/team-7.jpg",
  },
  {
    name: "Robert Kluge",
    bio: "Robert Kluge arbeitet am Deutschen Museum in München und unterstützt unsere Initiative „Weihnachtspost für Kyiv“ tatkräftig bei der Übergabe der Weihnachtsgeschenke an Grundschulkinder vor Ort. Da er Russisch spricht (aber kein Ukrainisch), übersetzt er bei Bedarf – fragt vor jedem Gespräch aber bewusst nach, ob Russisch passt oder Englisch besser ist, was in rund 90 % der Fälle problemlos funktioniert. So sorgt er für eine unkomplizierte und respektvolle Verständigung vor Ort.",
    image: "/team/team-8.jpg",
  },
];

export default function TeamPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Zurück zur Fotogalerie
          </Link>
        </div>

        <div className="mx-auto max-w-3xl text-center">
          <div
            className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-1 text-xs font-semibold"
            style={{ color: "var(--accent-text)" }}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Ehrenamtliche Helferinnen &amp; Helfer</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Das Team hinter „Päckchen mit Herz“
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            Eine Gruppe ehrenamtlicher Helferinnen und Helfer aus München, die
            jedes Jahr im Advent tausende Weihnachtspäckchen einsammeln, nach
            Kyiv bringen und persönlich an die Grundschulkinder übergeben.
            Fahre mit der Maus über ein Foto (oder tippe darauf), um mehr zu
            erfahren.
          </p>
        </div>

        <TeamGrid members={TEAM_MEMBERS} />

        <div className="mt-14 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 text-center shadow-xs sm:p-8">
          <Heart className="mx-auto h-7 w-7 text-rose-500" />
          <h2 className="mt-3 text-xl font-bold text-[var(--text-primary)]">
            Gemeinsam für Kinder in Kyiv
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
            Vielen Dank an alle Münchner Schulen, Eltern, Kinder, Fahrer und
            Spender, die diese Aktion jedes Jahr möglich machen.
          </p>
          <div className="mt-5">
            <Link
              href="/#galerie"
              className="btn-ua-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm"
            >
              Zur Fotogalerie
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
