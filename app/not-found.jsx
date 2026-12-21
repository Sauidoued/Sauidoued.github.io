import Link from 'next/link';

export const metadata = { title: 'Page introuvable' };

export default function Introuvable() {
  return (
    <div className="vide">
      <h1 className="hero__titre">Page introuvable</h1>
      <p>Cette revue n&apos;existe pas (ou plus).</p>
      <p>
        <Link href="/">Voir la revue du jour</Link> · <Link href="/archives/">Les archives</Link>
      </p>
    </div>
  );
}
