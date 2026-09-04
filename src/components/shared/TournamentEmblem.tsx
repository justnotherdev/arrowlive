'use client';

import { useState, useEffect } from 'react';

interface Props {
  id: string;
  name: string;
}

const BASE = 'https://www.ianseo.net';

export function TournamentEmblem({ id, name }: Props) {
  const [mounted, setMounted] = useState(false);
  const [tried, setTried] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const year = new Date().getFullYear();
  const src0 = `${BASE}/TourData/${year}/${id}/Header/topright.png`;
  const src1 = `${BASE}/TourData/${year}/${id}/Header/topleft.png`;

  const initials = name
    .split(' ')
    .filter(w => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map(w => w[0])
    .join('') || 'T';

  if (!mounted) return null;

  if (failed) {
    return (
      <span className="text-[9px] font-black italic text-[var(--accent-navy)]">{initials}</span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={tried === 0 ? src0 : src1}
      alt={name}
      onError={() => tried === 0 ? setTried(1) : setFailed(true)}
      className="w-full h-full object-contain"
    />
  );
}
