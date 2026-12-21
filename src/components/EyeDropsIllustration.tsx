import React from 'react';

type Variant =
  | 'lubricant'
  | 'antiAllergy'
  | 'antibiotic'
  | 'antiInflammatory'
  | 'dilating'
  | 'handwash'
  | 'pocket'
  | 'instill'
  | 'close'
  | 'punctum'
  | 'sterile';

const C = {
  ink: '#0a0a0a',
  terra: '#b15f2c',
  terraSoft: '#c97a4a',
  sage: '#8A9A7B',
  sageSoft: '#c9d1bd',
  paper: '#ffffff',
  tint: '#f4e5d8',
};

const S = {
  stroke: C.ink,
  strokeWidth: 5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
};

const EyeAlmond = ({ cx = 100, cy = 110, rx = 58, ry = 34, pupilR = 13 }: { cx?: number; cy?: number; rx?: number; ry?: number; pupilR?: number }) => (
  <g>
    <path
      d={`M ${cx - rx} ${cy} Q ${cx} ${cy - ry * 2} ${cx + rx} ${cy} Q ${cx} ${cy + ry * 2} ${cx - rx} ${cy}`}
      {...S}
      stroke={C.ink}
    />
    <circle cx={cx} cy={cy} r={pupilR} fill={C.ink} />
    <circle cx={cx - pupilR * 0.35} cy={cy - pupilR * 0.35} r={pupilR * 0.28} fill={C.paper} />
  </g>
);

const Droplet = ({ cx, cy, r = 12, color = C.terra }: { cx: number; cy: number; r?: number; color?: string }) => (
  <path
    d={`M ${cx} ${cy - r * 1.5} C ${cx + r} ${cy - r * 0.3} ${cx + r} ${cy + r * 0.7} ${cx} ${cy + r * 0.7} C ${cx - r} ${cy + r * 0.7} ${cx - r} ${cy - r * 0.3} ${cx} ${cy - r * 1.5} Z`}
    fill={color}
  />
);

export function EyeDropsIllustration({ variant, className = '' }: { variant: Variant; className?: string }) {
  return (
    <div className={`relative w-full aspect-square ${className}`}>
      <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
        <rect width="200" height="200" rx="40" fill={C.tint} />
        {variant === 'lubricant' && (
          <g>
            {/* tear film layers */}
            <path d="M 24 168 Q 60 158 96 168 T 168 168" {...S} stroke={C.sageSoft} strokeWidth={6} />
            <path d="M 30 178 Q 66 168 102 178 T 172 178" {...S} stroke={C.sageSoft} strokeWidth={6} />
            {/* bottle */}
            <rect x="70" y="18" width="60" height="58" rx="10" fill={C.paper} stroke={C.ink} strokeWidth={5} />
            <rect x="88" y="6" width="24" height="14" rx="4" fill={C.terra} stroke={C.ink} strokeWidth={4} />
            <line x1="78" y1="34" x2="122" y2="34" {...S} stroke={C.terraSoft} strokeWidth={4} />
            <rect x="82" y="48" width="36" height="10" rx="3" fill={C.terraSoft} />
            <Droplet cx={100} cy={104} />
            {/* eye receiving */}
            <path d="M 42 150 Q 100 118 158 150 Q 100 182 42 150" {...S} stroke={C.ink} />
            <circle cx="100" cy="150" r="9" fill={C.ink} />
          </g>
        )}
        {variant === 'antiAllergy' && (
          <g>
            {/* pollen grains */}
            <g fill={C.terraSoft}>
              <circle cx="46" cy="70" r="7" />
              <circle cx="30" cy="96" r="5" />
              <circle cx="52" cy="120" r="6" />
              <circle cx="34" cy="142" r="4" />
            </g>
            {/* shield blocking */}
            <path d="M 100 34 L 150 52 L 150 104 Q 150 152 100 172 Q 50 152 50 104 L 50 52 Z" fill={C.sage} />
            <path d="M 82 104 L 96 118 L 122 86" stroke={C.paper} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <EyeAlmond cx={112} cy={150} rx={38} ry={22} pupilR={9} />
          </g>
        )}
        {variant === 'antibiotic' && (
          <g>
            {/* bacterial chain */}
            <g fill={C.terraSoft}>
              <circle cx="150" cy="52" r="8" />
              <circle cx="166" cy="72" r="6" />
              <circle cx="152" cy="92" r="7" />
              <circle cx="168" cy="112" r="5" />
              <circle cx="150" cy="130" r="8" />
            </g>
            {/* medical cross target */}
            <circle cx="82" cy="102" r="46" {...S} stroke={C.ink} />
            <circle cx="82" cy="102" r="28" {...S} stroke={C.sage} />
            <path d="M 62 102 h 40 M 82 82 v 40" {...S} stroke={C.terra} strokeWidth={10} />
            <Droplet cx={82} cy={30} r={11} color={C.terra} />
          </g>
        )}
        {variant === 'antiInflammatory' && (
          <g>
            {/* flame cooling to snowflake */}
            <g>
              <path d="M 46 150 C 32 138 38 118 52 108 C 56 124 70 132 62 148 Q 52 162 46 150 Z" fill={C.terraSoft} />
              <path d="M 60 156 C 52 148 56 136 64 130" {...S} stroke={C.sage} strokeWidth={5} />
            </g>
            {/* shield with calm eye */}
            <path d="M 112 34 L 158 50 L 158 98 Q 158 142 112 164 Q 66 142 66 98 L 66 50 Z" fill={C.paper} stroke={C.ink} strokeWidth={5} />
            <EyeAlmond cx={112} cy={100} rx={34} ry={20} pupilR={8} />
            {/* snowflake */}
            <g transform="translate(160 168) scale(0.7)" stroke={C.sage} strokeWidth={4} strokeLinecap="round">
              <line x1="0" y1="-14" x2="0" y2="14" />
              <line x1="-12" y1="-7" x2="12" y2="7" />
              <line x1="-12" y1="7" x2="12" y2="-7" />
            </g>
          </g>
        )}
        {variant === 'dilating' && (
          <g>
            {/* rays */}
            <g stroke={C.terraSoft} strokeWidth={5} strokeLinecap="round">
              <line x1="100" y1="22" x2="100" y2="48" />
              <line x1="46" y1="46" x2="64" y2="64" />
              <line x1="154" y1="46" x2="136" y2="64" />
              <line x1="28" y1="100" x2="54" y2="100" />
              <line x1="172" y1="100" x2="146" y2="100" />
              <line x1="46" y1="154" x2="64" y2="136" />
              <line x1="154" y1="154" x2="136" y2="136" />
              <line x1="100" y1="178" x2="100" y2="152" />
            </g>
            {/* wide-open eye with big pupil */}
            <path d="M 30 106 Q 100 44 170 106 Q 100 168 30 106" {...S} stroke={C.ink} />
            <circle cx="100" cy="106" r="30" fill={C.ink} />
            <circle cx="88" cy="94" r="9" fill={C.paper} />
            <circle cx="108" cy="120" r="5" fill={C.terraSoft} />
            {/* widen arrow */}
            <path d="M 74 66 L 92 58 M 92 58 L 90 72" {...S} stroke={C.terra} strokeWidth={5} />
            <path d="M 126 66 L 108 58 M 108 58 L 110 72" {...S} stroke={C.terra} strokeWidth={5} />
          </g>
        )}
        {variant === 'handwash' && (
          <g>
            {/* faucet */}
            <path d="M 60 40 h 40 a 10 10 0 0 1 10 10 v 12" {...S} stroke={C.ink} strokeWidth={6} />
            <line x1="60" y1="28" x2="60" y2="48" {...S} stroke={C.ink} strokeWidth={6} />
            <Droplet cx={110} cy={74} r={7} color={C.terra} />
            <Droplet cx={98} cy={92} r={5} color={C.terraSoft} />
            {/* hands */}
            <path d="M 78 128 Q 70 148 84 156 Q 100 164 112 152 Q 120 142 112 130" {...S} stroke={C.sage} strokeWidth={6} />
            <path d="M 116 116 Q 132 128 128 148 Q 124 162 106 164" {...S} stroke={C.sage} strokeWidth={6} />
            {/* bubbles */}
            <g stroke={C.terraSoft} strokeWidth={3} fill="none">
              <circle cx="146" cy="118" r="6" />
              <circle cx="158" cy="132" r="4" />
              <circle cx="150" cy="146" r="3" />
            </g>
          </g>
        )}
        {variant === 'pocket' && (
          <g>
            {/* upper lid */}
            <path d="M 28 92 Q 100 44 172 92" {...S} stroke={C.ink} />
            {/* eyeball */}
            <circle cx="100" cy="106" r="42" fill={C.paper} stroke={C.ink} strokeWidth={5} />
            <circle cx="100" cy="106" r="12" fill={C.ink} />
            {/* lower lid pulled down forming pocket */}
            <path d="M 30 118 Q 100 176 172 118" {...S} stroke={C.ink} />
            <path d="M 44 146 Q 100 178 156 146" {...S} stroke={C.terra} strokeWidth={5} />
            {/* finger */}
            <path d="M 148 178 Q 156 150 144 140 Q 136 136 132 144" {...S} stroke={C.sage} strokeWidth={6} />
          </g>
        )}
        {variant === 'instill' && (
          <g>
            {/* bottle tip */}
            <rect x="84" y="18" width="32" height="34" rx="6" fill={C.paper} stroke={C.ink} strokeWidth={5} />
            <path d="M 92 52 L 96 64 L 104 64 L 108 52" fill={C.terra} stroke={C.ink} strokeWidth={4} />
            <Droplet cx={100} cy={84} r={9} color={C.terra} />
            {/* open eye pocket below */}
            <path d="M 34 138 Q 100 92 166 138" {...S} stroke={C.ink} />
            <circle cx="100" cy="142" r="30" fill={C.paper} stroke={C.ink} strokeWidth={5} />
            <circle cx="100" cy="142" r="10" fill={C.ink} />
            <path d="M 40 158 Q 100 194 160 158" {...S} stroke={C.ink} />
            <line x1="100" y1="66" x2="100" y2="74" {...S} stroke={C.ink} strokeWidth={4} />
          </g>
        )}
        {variant === 'close' && (
          <g>
            {/* gently closed lid */}
            <path d="M 34 112 Q 100 164 166 112" {...S} stroke={C.ink} strokeWidth={6} />
            {/* lashes */}
            <g {...S} stroke={C.ink} strokeWidth={4}>
              <line x1="44" y1="106" x2="52" y2="98" />
              <line x1="64" y1="120" x2="66" y2="108" />
              <line x1="100" y1="130" x2="100" y2="118" />
              <line x1="136" y1="120" x2="134" y2="108" />
              <line x1="156" y1="106" x2="148" y2="98" />
            </g>
            {/* calm check */}
            <path d="M 118 54 L 132 68 L 162 34" {...S} stroke={C.terra} strokeWidth={7} />
          </g>
        )}
        {variant === 'punctum' && (
          <g>
            {/* eye */}
            <path d="M 30 108 Q 100 52 170 108 Q 100 164 30 108" {...S} stroke={C.ink} />
            <circle cx="112" cy="108" r="14" fill={C.ink} />
            <circle cx="106" cy="102" r="4" fill={C.paper} />
            {/* punctum at inner corner */}
            <circle cx="44" cy="108" r="9" fill={C.terra} />
            {/* finger pressing */}
            <path d="M 18 152 Q 30 124 44 116 Q 52 112 52 120 Q 50 140 40 158" {...S} stroke={C.sage} strokeWidth={6} />
            {/* arrow to punctum */}
            <path d="M 74 84 L 56 96 M 56 96 L 68 102" {...S} stroke={C.terra} strokeWidth={5} />
          </g>
        )}
        {variant === 'sterile' && (
          <g>
            {/* clock */}
            <circle cx="100" cy="100" r="58" {...S} stroke={C.ink} />
            <circle cx="100" cy="100" r="6" fill={C.ink} />
            <line x1="100" y1="100" x2="100" y2="58" {...S} stroke={C.terra} strokeWidth={5} />
            <line x1="100" y1="100" x2="128" y2="108" {...S} stroke={C.ink} strokeWidth={5} />
            {/* 5-min markers */}
            <g {...S} stroke={C.sage} strokeWidth={3}>
              <line x1="100" y1="38" x2="100" y2="46" />
              <line x1="100" y1="154" x2="100" y2="162" />
              <line x1="38" y1="100" x2="46" y2="100" />
              <line x1="154" y1="100" x2="162" y2="100" />
            </g>
            <text x="100" y="146" textAnchor="middle" fontSize="18" fontWeight="700" fill={C.terra} fontFamily="Onest, sans-serif">5</text>
            {/* spaced drops */}
            <g fill={C.terraSoft}>
              <circle cx="34" cy="46" r="5" />
              <circle cx="166" cy="46" r="5" />
              <circle cx="34" cy="156" r="5" />
              <circle cx="166" cy="156" r="5" />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
