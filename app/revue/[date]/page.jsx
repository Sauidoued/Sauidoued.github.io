import Link from 'next/link';
import { notFound } from 'next/navigation';
import CarteRevue from '@/components/CarteRevue';
import BarrePartage from '@/components/BarrePartage';
import {
  formatDate,
  getRevue,
  getRevues,
  getVoisines,
  textePublication,
  titreCourt,
} from '@/lib/revues';
import { SITE_URL } from '@/lib/site';

export function generateStaticParams() {
  return getRevues().map((r) => ({ date: r.date }));
}

export async function generateMetadata({ params }) {
  const { date } = await params;
  const revue = getRevue(date);
  if (!revue) return { title: 'Revue introuvable' };

  const d = formatDate(revue.date);
  const titre = `Revue du ${d.weekday} ${d.day} ${d.month} ${d.year}`;
  const description = `${titreCourt(revue)}. Coup sûr : ${revue.pronos.coupSur.join(', ')} — Favoris : ${revue.pronos.favoris.join(', ')}.`;

  return {
    title: titre,
    description,
    alternates: { canonical: `/revue/${revue.date}/` },
    openGraph: {
      type: 'article',
      title: `${titre} · Capbleu Turf`,
      description,
      url: `/revue/${revue.date}/`,
      images: [
        {
          url: `/og/${revue.date}.png`,
          width: 1200,
          height: 630,
          alt: `${titre} — ${titreCourt(revue)}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${titre} · Capbleu Turf`,
      description,
      images: [`/og/${revue.date}.png`],
    },
  };
}

export default async function PageRevue({ params }) {
  const { date } = await params;
  const revue = getRevue(date);
  if (!revue) notFound();

  const d = formatDate(revue.date);
  const url = `${SITE_URL}/revue/${revue.date}/`;
  const { precedente, suivante } = getVoisines(revue.date);

  return (
    <>
      <section className="hero">
        <p className="hero__surtitre">
          <Link href="/archives/">Archives</Link> · Revue
        </p>
        <h1 className="hero__titre">
          {d.weekday} {d.day} {d.month} {d.year}
        </h1>
        <p className="hero__texte">{titreCourt(revue)}</p>
      </section>

      <CarteRevue revue={revue} />

      <BarrePartage texte={textePublication(revue, url)} url={url} titre={`Capbleu Turf — ${d.long}`} />

      <nav className="voisines" aria-label="Autres revues">
        {precedente ? (
          <Link href={`/revue/${precedente.date}/`} className="voisine">
            <span className="voisine__dir">← Précédente</span>
            <span className="voisine__nom">{formatDate(precedente.date).court}</span>
          </Link>
        ) : (
          <span />
        )}
        {suivante ? (
          <Link href={`/revue/${suivante.date}/`} className="voisine voisine--droite">
            <span className="voisine__dir">Suivante →</span>
            <span className="voisine__nom">{formatDate(suivante.date).court}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
