// Drawings share one vocabulary: a sheet (a record), a thread (the path it takes) and three evidence marks.
// Every colour comes from the theme, so the artwork follows the chosen palette.

export type EvidenceKind = 'self' | 'document' | 'assessed'

// The mark fills up as the evidence gets stronger, so the level is readable without colour.
export function EvidenceMark({ kind, size = 22 }: { kind: EvidenceKind; size?: number }) {
  return (
    <svg className={`evidence-mark evidence-mark-${kind}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="none" strokeWidth="2" strokeDasharray={kind === 'self' ? '3.4 3.6' : undefined} />
      {kind === 'document' && <path d="M12 2a10 10 0 0 1 0 20z" className="mark-fill" />}
      {kind === 'assessed' && <><circle cx="12" cy="12" r="10" className="mark-fill" /><path d="m7.5 12.3 3 3 6-6.4" fill="none" strokeWidth="2.4" className="mark-check" /></>}
    </svg>
  )
}

function Sheet({ x, y, width, height, className = '' }: { x: number; y: number; width: number; height: number; className?: string }) {
  return <rect x={x} y={y} width={width} height={height} rx="14" className={`art-sheet ${className}`} />
}

const Line = ({ x, y, width, strong = false }: { x: number; y: number; width: number; strong?: boolean }) => (
  <rect x={x} y={y} width={width} height={strong ? 11 : 8} rx={strong ? 5.5 : 4} className={strong ? 'art-text-strong' : 'art-text'} />
)

// Employers: many loose sheets become one short, ordered stack.
export function ShortlistArt() {
  return (
    <svg className="art" viewBox="0 0 520 400" aria-hidden="true">
      <g className="art-faded">
        <g transform="rotate(-14 90 110)"><Sheet x={20} y={50} width={130} height={150} /><Line x={38} y={74} width={70} /><Line x={38} y={94} width={90} /></g>
        <g transform="rotate(9 120 240)"><Sheet x={50} y={180} width={130} height={150} /><Line x={68} y={204} width={82} /><Line x={68} y={224} width={60} /></g>
        <g transform="rotate(-5 60 300)"><Sheet x={6} y={250} width={120} height={130} /><Line x={24} y={274} width={64} /></g>
      </g>
      <path className="art-thread" d="M170 120C250 90 210 210 292 200M186 250c50 20 60-46 106-50M126 312c90 40 110-100 166-112" />
      <Sheet x={292} y={34} width={208} height={336} className="art-sheet-front" />
      <Line x={316} y={62} width={104} strong />
      {[108, 188, 268].map((y, index) => (
        <g key={y}>
          <circle cx={332} cy={y + 24} r={16} className="art-tint" />
          <Line x={360} y={y + 10} width={[92, 74, 84][index]} strong />
          <Line x={360} y={y + 32} width={[60, 82, 52][index]} />
          <circle cx={470} cy={y + 24} r={10} className={index === 0 ? 'art-accent' : 'art-ring'} />
          {index === 0 && <path d={`m465 ${y + 24} 4 4 7-8`} className="art-check" />}
        </g>
      ))}
    </svg>
  )
}

// Candidates and privacy: the record stays on your side until you open the gate.
export function ConsentArt() {
  return (
    <svg className="art" viewBox="0 0 520 400" aria-hidden="true">
      <rect x="0" y="40" width="250" height="320" rx="28" className="art-ground" />
      <Sheet x={36} y={82} width={188} height={236} className="art-sheet-front" />
      <circle cx={76} cy={124} r={20} className="art-accent" />
      <Line x={108} y={112} width={78} strong /><Line x={108} y={132} width={54} />
      {[178, 214, 250].map((y, index) => <g key={y}><circle cx={66} cy={y + 5} r={8} className={index < 2 ? 'art-accent' : 'art-ring'} /><Line x={86} y={y} width={[104, 84, 96][index]} /></g>)}
      <path className="art-thread" d="M224 200h84" />
      <rect x="292" y="164" width="124" height="72" rx="36" className="art-switch" />
      <circle cx="380" cy="200" r="27" className="art-knob" />
      <path d="m369 200 8 8 14-16" className="art-check art-check-dark" />
      <path className="art-thread" d="M416 200h40" />
      <rect x="456" y="130" width="64" height="140" rx="18" className="art-ground" />
      <circle cx="488" cy="176" r="12" className="art-text-strong" /><path d="M466 236c0-16 10-26 22-26s22 10 22 26" className="art-text-strong" />
    </svg>
  )
}

// How it works and About: one thread through every check.
export function ThreadArt() {
  return (
    <svg className="art" viewBox="0 0 520 400" aria-hidden="true">
      <path className="art-thread art-thread-wide" d="M20 330C110 330 90 210 170 210s60 110 140 110 50-230 180-250" />
      <g transform="translate(20 330)"><circle r="17" className="art-dot-open" strokeDasharray="6 6" /></g>
      <g transform="translate(170 210)"><circle r="24" className="art-dot-open" /><path d="M0-24a24 24 0 0 1 0 48z" className="art-accent" /></g>
      <g transform="translate(310 320)"><circle r="31" className="art-dot-open" /><path d="M0-31a31 31 0 1 1-31 31H0z" className="art-accent" /></g>
      <g transform="translate(462 82)"><circle r="42" className="art-accent" /><path d="m-17 1 12 12 23-26" className="art-check art-check-large" /></g>
      <g className="art-faded"><Sheet x={40} y={60} width={150} height={92} /><Line x={62} y={86} width={90} strong /><Line x={62} y={108} width={64} /></g>
      <g><Sheet x={222} y={176} width={176} height={84} className="art-sheet-front" /><Line x={244} y={202} width={110} strong /><Line x={244} y={224} width={76} /></g>
    </svg>
  )
}

// Partners: two different shapes that hold one another.
export function PartnerArt() {
  return (
    <svg className="art" viewBox="0 0 520 400" aria-hidden="true">
      <rect x="60" y="90" width="230" height="230" rx="64" className="art-ground" />
      <circle cx="330" cy="205" r="132" className="art-lens" />
      <path d="M208 153a132 132 0 0 0-1 107h18a64 64 0 0 0 64-64v-43z" className="art-accent" />
      <path className="art-thread" d="M104 205h108M462 205h-116" />
      <circle cx="104" cy="205" r="11" className="art-text-strong" /><circle cx="462" cy="205" r="11" className="art-text-strong" />
      <path d="m228 204 14 14 28-31" className="art-check art-check-large" />
    </svg>
  )
}

export function LibraryArt() {
  return (
    <svg className="art" viewBox="0 0 520 400" aria-hidden="true">
      <path className="art-line" d="M30 330h460" />
      {[[70, 130, 62, 'art-ground'], [138, 90, 48, 'art-accent'], [192, 158, 74, 'art-text-strong'], [272, 112, 54, 'art-ground']].map(([x, y, width, name]) => (
        <g key={String(x)}><rect x={x} y={y} width={width} height={328 - Number(y)} rx="8" className={String(name)} /><path d={`M${Number(x) + 12} ${Number(y) + 34}h${Number(width) - 24}M${Number(x) + 12} ${Number(y) + 48}h${Number(width) - 24}`} className="art-spine" /></g>
      ))}
      <g transform="rotate(16 390 330)"><rect x="350" y="124" width="58" height="204" rx="8" className="art-lens" /><path d="M362 158h34M362 172h34" className="art-spine" /></g>
    </svg>
  )
}
