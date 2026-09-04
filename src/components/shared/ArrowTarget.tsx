'use client';

import type { ArrowScore } from '@/core/types';

const RING_SCALE = 0.88;
function rs(r: number) { return +(r * RING_SCALE).toFixed(2); }

// Full recurve 10-ring face — painted largest→smallest
const RECURVE_RINGS = [
  { r: rs(48),   fill: '#dde0e8', stroke: '#c8ccd6' }, // 1
  { r: rs(43),   fill: '#dde0e8', stroke: '#c8ccd6' }, // 2
  { r: rs(38.5), fill: '#5a6075', stroke: '#4a5065' }, // 3
  { r: rs(34),   fill: '#5a6075', stroke: '#4a5065' }, // 4
  { r: rs(29.5), fill: '#4a80c8', stroke: '#3a70b8' }, // 5
  { r: rs(25),   fill: '#4a80c8', stroke: '#3a70b8' }, // 6
  { r: rs(20.5), fill: '#d45c52', stroke: '#c44c42' }, // 7
  { r: rs(16),   fill: '#d45c52', stroke: '#c44c42' }, // 8
  { r: rs(11.5), fill: '#e8b840', stroke: '#d4a030' }, // 9
  { r: rs(7),    fill: '#e8b840', stroke: '#d4a030' }, // 10
  { r: rs(3),    fill: '#f0d060', stroke: '#dab840' }, // X
];

// WA 122cm target: 1-2=white, 3-4=black, 5-6=blue, 7-8=red, 9-10=gold, X=inner gold
// Each colour band covers 2 score zones; ring radii from WA spec (centre=0, r=48=edge)
// Outer boundaries per score (larger r = lower score):
//   X:r=3, 10:r=7, 9:r=11.5, 8:r=16, 7:r=20.5, 6:r=25, 5:r=29.5, 4:r=34, 3:r=38.5, 2:r=43, 1:r=48
const RING_OUTER: Record<number, number> = {
  10: rs(7),  9: rs(11.5), 8: rs(16),  7: rs(20.5), 6: rs(25),
   5: rs(29.5), 4: rs(34), 3: rs(38.5), 2: rs(43),  1: rs(48), 0: rs(48),
};
const RING_INNER: Record<number, number> = {
  10: rs(3),  9: rs(7),   8: rs(11.5), 7: rs(16),  6: rs(20.5),
   5: rs(25), 4: rs(29.5), 3: rs(34),  2: rs(38.5), 1: rs(43), 0: rs(43),
};

const SCORE_TO_RADIUS: Record<number, number> = {
  10: rs(5),    // midpoint 3–7
  9:  rs(9.25), // midpoint 7–11.5
  8:  rs(13.75),
  7:  rs(18.25),
  6:  rs(22.75),
  5:  rs(27.25),
  4:  rs(31.75),
  3:  rs(36.25),
  2:  rs(40.75),
  1:  rs(45.5),
  0:  rs(45.5),
};

// Compound single-spot face: outer ring is 6 (no 1-5), yellow inner zone enlarged
// Scale so the 6-ring fills the full viewBox (r=48 maps to score-6 boundary)
// Original score-6 outer = 20.5, scale factor = 48/20.5 ≈ 2.34
const COMPOUND_SCALE = 48 / 20.5;
function cs(r: number) { return +(r * COMPOUND_SCALE).toFixed(2); }

const COMPOUND_RINGS = [
  { r: cs(20.5), fill: '#4a80c8', stroke: '#3a70b8' }, // 6
  { r: cs(16),   fill: '#d45c52', stroke: '#c44c42' }, // 7
  { r: cs(11.5), fill: '#d45c52', stroke: '#c44c42' }, // 8
  { r: cs(7),    fill: '#e8b840', stroke: '#d4a030' }, // 9
  { r: cs(3),    fill: '#e8b840', stroke: '#d4a030' }, // 10
  { r: cs(1.2),  fill: '#f0d060', stroke: '#dab840' }, // X
];

// Compound ring boundaries scaled
const COMPOUND_OUTER: Record<number, number> = {
  10: cs(3), 9: cs(7), 8: cs(11.5), 7: cs(16), 6: cs(20.5),
};
const COMPOUND_INNER: Record<number, number> = {
  10: 0, 9: cs(3), 8: cs(7), 7: cs(11.5), 6: cs(16),
};

function hash(a: number, b: number, c: number): number {
  let x = (a * 2654435761 + b * 2246822519 + c * 3266489917) >>> 0;
  x = ((x ^ (x >>> 16)) * 0x45d9f3b) >>> 0;
  x = ((x ^ (x >>> 16)) * 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 16)) / 0xffffffff;
}

interface ArrowPlacement {
  x: number;
  y: number;
  score: number;
}

function clampToRing(
  cx: number, cy: number, score: number,
  outerMap: Record<number, number>, innerMap: Record<number, number>
): { x: number; y: number } {
  const dx = cx - 50;
  const dy = cy - 50;
  const dist = Math.sqrt(dx * dx + dy * dy) || 0.001;
  const inner = innerMap[score] ?? 0;
  const outer = outerMap[score] ?? 48;
  const ringW = outer - inner;
  const lo = inner + ringW * 0.1;
  const hi = outer - ringW * 0.1;
  const clamped = Math.min(Math.max(dist, lo), hi);
  return {
    x: 50 + (dx / dist) * clamped,
    y: 50 + (dy / dist) * clamped,
  };
}

function computePlacements(
  distances: ArrowScore[][],
  outerMap: Record<number, number>,
  innerMap: Record<number, number>,
  radiusMap: Record<number, number>,
): ArrowPlacement[] {
  const placements: ArrowPlacement[] = [];

  distances.forEach((distArrows, distIdx) => {
    const endSize = distArrows.length % 6 === 0 ? 6 : distArrows.length % 3 === 0 ? 3 : 3;
    const ends: ArrowScore[][] = [];
    for (let i = 0; i < distArrows.length; i += endSize) {
      ends.push(distArrows.slice(i, i + endSize));
    }

    ends.forEach((end, endIdx) => {
      const anchorAngle = hash(distIdx, endIdx, 0) * Math.PI * 2;

      end.forEach((arrow, arrowIdx) => {
        if (arrow.isMiss) return;
        const score = arrow.value;
        if (!(score in outerMap)) return;

        const inner = outerMap[score] !== undefined ? (outerMap[score] + (innerMap[score] ?? 0)) / 2 : 22;
        const ringW = (outerMap[score] ?? 48) - (innerMap[score] ?? 0);
        // Place arrow within its own ring, scatter by up to 40% of ring width
        const baseR = radiusMap[score] ?? inner;
        const scatterAngle = hash(distIdx, endIdx, arrowIdx + 2) * Math.PI * 2;
        const scatterDist = ringW * 0.4 * (hash(distIdx, endIdx, arrowIdx + 10) - 0.5);
        // Group arrows of same end around shared anchor angle, vary per arrow
        const arrowAngle = anchorAngle + (hash(distIdx, endIdx, arrowIdx + 20) - 0.5) * 1.2;
        const rawX = 50 + Math.cos(arrowAngle) * (baseR + scatterDist);
        const rawY = 50 + Math.sin(arrowAngle) * (baseR + scatterDist);

        const { x, y } = clampToRing(rawX, rawY, score, outerMap, innerMap);
        placements.push({ x, y, score });
      });
    });
  });

  return placements;
}

// Scaled radius map for compound
const COMPOUND_SCORE_TO_RADIUS: Record<number, number> = Object.fromEntries(
  Object.entries(SCORE_TO_RADIUS).map(([k, v]) => [k, +(v * COMPOUND_SCALE).toFixed(2)])
);

interface Props {
  distances: ArrowScore[][];
  discipline?: string;
  size?: number;
  showScores?: boolean;
}

export function ArrowTarget({ distances, discipline = 'recurve', size = 200, showScores = false }: Props) {
  const isCompound = discipline === 'compound';

  const rings = isCompound ? COMPOUND_RINGS : RECURVE_RINGS;
  const outerMap = isCompound ? COMPOUND_OUTER : RING_OUTER;
  const innerMap = isCompound ? COMPOUND_INNER : RING_INNER;
  const radiusMap = isCompound ? COMPOUND_SCORE_TO_RADIUS : SCORE_TO_RADIUS;

  const placements = computePlacements(distances, outerMap, innerMap, radiusMap);

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="drop-shadow-lg">
      {rings.map((ring, i) => (
        <circle key={i} cx="50" cy="50" r={ring.r} fill={ring.fill} stroke={ring.stroke} strokeWidth="0.5" />
      ))}
      <line x1="50" y1="47" x2="50" y2="53" stroke="rgba(0,0,0,0.15)" strokeWidth="0.3" />
      <line x1="47" y1="50" x2="53" y2="50" stroke="rgba(0,0,0,0.15)" strokeWidth="0.3" />
      {placements.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="1.05" fill="#1a1a2e" stroke="rgba(255,255,255,0.6)" strokeWidth="0.4" />
          {showScores && (
            <text x={p.x + 1.5} y={p.y - 1.5} fontSize="2.5" fill="red" fontWeight="bold">{p.score}</text>
          )}
        </g>
      ))}
    </svg>
  );
}
