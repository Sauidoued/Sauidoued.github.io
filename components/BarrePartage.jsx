'use client';

import { useEffect, useState } from 'react';

export default function BarrePartage({ texte, url, titre }) {
  const [copie, setCopie] = useState(false);
  const [peutPartager, setPeutPartager] = useState(false);

  useEffect(() => {
    setPeutPartager(typeof navigator !== 'undefined' && !!navigator.share);
  }, []);

  useEffect(() => {
    if (!copie) return;
    const t = setTimeout(() => setCopie(false), 2200);
    return () => clearTimeout(t);
  }, [copie]);

  async function copier() {
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(true);
    } catch {
      // Repli pour les navigateurs anciens / contexte non sécurisé
      const zone = document.createElement('textarea');
      zone.value = texte;
      zone.setAttribute('readonly', '');
      zone.style.position = 'fixed';
      zone.style.opacity = '0';
      document.body.appendChild(zone);
      zone.select();
      document.execCommand('copy');
      document.body.removeChild(zone);
      setCopie(true);
    }
  }

  async function partager() {
    try {
      await navigator.share({ title: titre, text: texte, url });
    } catch {
      /* partage annulé */
    }
  }

  const lienFacebook = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

  return (
    <div className="barre">
      <button type="button" className="bouton bouton--principal" onClick={copier}>
        {copie ? '✓ Texte copié' : 'Copier le texte Facebook'}
      </button>

      {peutPartager ? (
        <button type="button" className="bouton" onClick={partager}>
          Partager…
        </button>
      ) : null}

      <a className="bouton" href={lienFacebook} target="_blank" rel="noreferrer noopener">
        Facebook
      </a>

      <button type="button" className="bouton bouton--discret" onClick={() => window.print()}>
        Imprimer / PDF
      </button>
    </div>
  );
}
