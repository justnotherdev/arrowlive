'use client';

import { useState } from 'react';

interface Props {
  id: string;
  name: string;
}

const BASE = 'https://www.ianseo.net';
const year = new Date().getFullYear();

export function TournamentEmblem({ id, name }: Props) {
  const [src, setSrc] = useState(`${BASE}/TourData/${year}/${id}/Header/topright.png`);
  const [tried, setTried] = useState(0);
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(w => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map(w => w[0])
    .join('') || 'T';

  function handleError() {
    if (tried === 0) {
      setSrc(`${BASE}/TourData/${year}/${id}/Header/topleft.png`);
      setTried(1);
    } else {
      setFailed(true);
    }
  }

  if (failed) {
    return (
      <span className="text-[9px] font-black italic text-[var(--accent-navy)]">{initials}</span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      onError={handleError}
      className="w-full h-full object-contain"
    />
  );
}
