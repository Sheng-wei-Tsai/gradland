/**
 * Original 404 scene in the same hand as components/Coast.tsx: flat silhouettes,
 * one tapered shadow per form, and the cockatoo's ringed eye for every animal.
 */

function Eye({ x, y, ring = 'var(--sand)', size = 1 }: { x: number; y: number; ring?: string; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle r="8" fill={ring} /><circle r="5.6" fill="var(--bark)" /><circle cx="1.4" cy="-1.6" r="1.7" fill="var(--sail)" />
    </g>
  );
}

function Kangaroo() {
  return (
    <g transform="translate(282 108)">
      {/* Far leg, far arm, far ear */}
      <path fill="var(--nf-roo-shade)" d="M150 330c34 6 26 32 2 44l80 6c14 3 14 16 2 17l-104-3z" />
      <path fill="var(--nf-roo-shade)" d="M160 168c24 8 32 26 36 42l24 14c8 6 2 15-8 12l-34-14c-14-12-24-32-18-54z" />
      <path fill="var(--nf-roo-shade)" d="M118 54C96 32 88-2 94-34c22 18 36 48 40 82z" />
      {/* Tail, back and chest in one line */}
      <path fill="var(--nf-roo)" d="M-146 396C-70 398-8 376 22 312c4-46 30-82 58-120 20-28 30-50 32-86l44-14c-4 34 12 46 18 72 10 44 4 92-10 128l-60 80-60-2C-2 402-70 412-146 396z" />
      <path fill="var(--nf-roo-shade)" d="M-146 396C-70 398 4 384 40 330l14 32C6 402-70 412-146 396z" />
      <path fill="var(--sand)" d="M156 100c0 34 16 46 22 72 8 44 4 92-10 128l-20 2c8-46 2-84-8-116-8-28-6-54 16-86z" />
      {/* Near leg */}
      <path fill="var(--nf-roo)" d="M36 274c30-54 136-46 154 16 6 28-22 40-44 54-14 10-26 18-28 30 24 4 66 4 92 10 14 4 12 16-2 16H88c-20 0-26-14-14-30 8-12 6-20-10-32-32-18-42-42-28-64z" />
      <path fill="var(--nf-roo-shade)" d="M36 274c24-44 98-46 134-14-46-14-92-2-108 30-10 24 2 44 24 62 14 12 10 24 0 38-8 10-4 10 2 10-20 0-26-14-14-30 8-12 6-20-10-32-32-18-42-42-28-64z" />
      {/* Near arm */}
      <path fill="var(--nf-roo)" d="M128 160c26-6 40 18 44 44l32 20c9 7 3 17-8 14l-42-16c-18-14-34-40-26-62z" />
      <path fill="var(--bark)" d="m190 215 16 10c8 7 2 16-8 13l-14-6z" />
      {/* Head turned back over the shoulder */}
      <path fill="var(--nf-roo)" d="M166 108c14-32-2-64-32-64-18 0-32 10-42 24-14 6-28 12-38 20-8 8-6 20 4 22 14 4 30 2 42 6 10 6 14 14 12 26z" />
      <path fill="var(--sand)" d="M58 110c14 4 30 2 42 6 6 4 10 8 12 14 14 0 32-10 40-24-26 12-54 4-80-10-10-2-18 4-14 14z" />
      <path fill="var(--bark)" d="M54 88c-8 7-7 17 0 21 8-2 16-8 18-18-5-6-12-7-18-3z" />
      <path fill="var(--nf-roo)" d="M124 54c-14-34-6-72 20-98 20 28 24 68 10 104z" />
      <path fill="var(--sand)" d="M136 46c-8-26-4-52 8-72 10 22 12 48 2 76z" />
      <Eye x={112} y={74} />
    </g>
  );
}

function Koala() {
  return (
    <g transform="translate(650 100)">
      {/* Back, haunch and both limbs round the trunk in one silhouette */}
      <path fill="var(--nf-koala)" d="M34 70C-4 104-20 166-2 212c14 34 54 40 90 24l50-12c18-4 16-26-2-26l-32 0c-16-10-20-32-6-48 16-6 30-8 42-8 18-2 20-20 4-24-30-6-46-18-50-44z" />
      <path fill="var(--nf-koala-shade)" d="M34 70C-4 104-20 166-2 212c14 34 54 40 90 24-44 2-68-20-70-60-2-40 14-70 38-92z" />
      <path fill="var(--nf-koala-shade)" d="M52 160c12-22 48-34 92-34 6 4 4 14-4 16-12 0-26 2-42 8-20-4-34 2-46 10zM36 206c6-30 38-34 62-12-20-6-42-6-62 12z" />
      <path stroke="var(--bark)" strokeWidth="4" strokeLinecap="round" d="m144 123 9 2m-10 5 11 1m-13 6 10-1m-13 67 10-1m-10 8 11-2m-14 9 10-4" />
      {/* Head tipped towards the track */}
      <g transform="translate(48 50) rotate(-12) scale(1.08)">
        <path fill="var(--nf-koala)" d="M-26-34c-6-26-44-30-58-8l-8 16 11-2-5 15 12-5 0 13 11-6 6 10c18-2 30-12 34-24zM26-34c6-26 44-30 58-8l8 16-11-2 5 15-12-5 0 13-11-6-6 10c-18-2-30-12-34-24z" />
        <path fill="var(--sail)" d="M-36-32c-6-14-28-16-37-1l-5 9 10-2-3 11 11-5 2 9c12-2 20-8 24-14zM36-32c6-14 28-16 37-1l5 9-10-2 3 11-11-5-2 9c-12-2-20-8-24-14z" />
        <path fill="var(--nf-koala)" d="M0-48c30-2 52 14 56 42 4 32-22 56-56 56s-60-24-56-56c4-28 26-44 56-42z" />
        <path fill="var(--nf-koala-shade)" d="M56-6c4 32-22 56-56 56-16 0-30-5-40-13 44 6 78-14 88-65q6 10 8 22z" />
        <path fill="var(--bark)" d="M-13-10c-1-20 27-20 26 0 5 19 1 40-13 41-14-1-18-22-13-41z" />
        <Eye x={-31} y={-3} ring="var(--nf-koala-shade)" size={0.95} /><Eye x={31} y={-3} ring="var(--nf-koala-shade)" size={0.95} />
      </g>
    </g>
  );
}

function Wombat() {
  return (
    <g transform="translate(598 386)">
      <path fill="var(--nf-wombat-shade)" d="M92 100h44l-4 30q-20 8-40 0zM166 98h36l-6 32q-18 8-34 0z" />
      <path fill="var(--nf-wombat-shade)" d="M62 26c-6-10-4-18 4-23 10 5 15 13 14 22z" />
      <path fill="var(--nf-wombat)" d="M2 72C2 48 24 34 46 27 84 0 156-10 204 18c42 24 52 66 34 96l-2 22q-20 8-42 0l-6-20c-26 8-58 8-84 2l-4 18q-22 8-46 0c4-8 4-16 2-24C28 114 4 98 2 72z" />
      <path fill="var(--nf-wombat-shade)" d="M204 18c42 24 52 66 34 96l-2 22q-10 4-20 4c4-22 2-32 10-50 10-26 4-50-22-72zM188 116c-26 8-58 8-84 2 34 0 62-8 82-26-2 10-2 16 2 24zM56 112c26 0 46-20 48-54 12 38-2 62-28 74q-2 4 0 8-12 0-22-4c4-8 4-16 2-24z" />
      <path fill="var(--nf-wombat)" d="M34 34c-4-14 0-24 9-28 9 6 13 16 10 26z" />
      <path fill="var(--nf-wombat-shade)" d="M39 29c-2-8 0-13 4-16 4 4 6 9 5 15z" />
      <path fill="var(--bark)" d="M2 72c0-11 4-19 12-24 11 0 17 8 14 18-4 9-15 12-26 6z" />
      <path stroke="var(--bark)" strokeWidth="4" strokeLinecap="round" d="m62 138-3 3m13-2-2 4m12-4-1 4m118-6-3 4m13-3-2 4m12-4-1 4" />
      <Eye x={50} y={57} size={0.82} />
    </g>
  );
}

export default function NotFoundWildlifeScene() {
  return (
    <svg className="coast-art not-found-art" viewBox="0 -44 900 604" aria-hidden="true" focusable="false" fill="none">
      <circle cx="446" cy="216" r="156" fill="var(--sun)" />
      <g fill="var(--cream)">
        <path d="M232 150h170q-8-7-40-8-9-18-32-13-28-36-64 5-20-4-34 16zM488 118h140q-6-6-34-7-19-28-50-5-20-7-56 12zM270 238h70v4h-70zM500 286h160v4H500z" />
      </g>
      <g stroke="var(--coast-ink)" strokeWidth="3.5" strokeLinecap="round">
        <path d="M150 176q19-4 29 10 4-19 23-25m-6-42q14-3 22 7 2-11 15-15m-119 38q10 0 14 8 4-10 14-10" />
      </g>
      {/* Ranges and billabong */}
      <path fill="var(--mist)" d="M120 362q60-32 122-28c62 4 84-38 142-30s74 8 108-6c70-30 90 4 160-26l100-20v140H120z" />
      <path fill="var(--distant)" d="M40 392q100-34 152-30c84 10 88-14 144-17s72-10 106-8q80-4 140-24l100-20v110H40z" />
      <path fill="var(--sea)" d="M0 390c190-12 232-20 362-24l240 4 98 4v150H0z" />
      <path fill="var(--surf)" d="M60 384q92-10 142-11l130-10 170-2-126 7 80 2-150 7-108 8zM110 420l108-6-30 5zM240 442l147-6-53 5zM150 462l70-4-28 5z" />
      <path fill="var(--sun)" opacity=".8" d="M464 380h98l-34 4h-48zm-10 12h109l-21 4h-65zm32 11h83l-44 4z" />
      {/* Bush closing in behind the gum, so the animals read against the dark */}
      <path fill="var(--bush)" d="M556 392c6-70 2-120 22-176 18-64 26-104 62-142 34-62 120-96 260-108v426z" />
      <path fill="var(--coast-ink)" d="M592 392c8-60 0-116 20-166 18-52 24-94 58-124 40-50 120-72 230-78v368z" />
      <path fill="var(--sand)" d="M900 392q-240-10-372 42c-120 52-330 4-528 96v30h900z" />
      {/* Foreground */}
      <path fill="var(--rock)" d="M0 560q70-52 220-62c220-2 330-28 444-66q110-34 236-30v162z" />
      <path fill="var(--bush)" d="M96 560q50-44 138-58 60-22 130-18 40-16 96-8 90-2 160-32 130-52 280-46v162z" />
      <path fill="var(--coast-ink)" d="M262 560q70-34 150-30 70-24 150-14 90-22 170-14 90-20 168-24v82z" />
      {/* Ghost gum */}
      <path fill="var(--sail)" d="M754-10c8 130-12 250-6 430q32 10 64 0c-10-150-2-280 16-430z" />
      <path fill="var(--sand)" d="M828-10c-18 150-26 280-16 430q-14 5-28 5c-10-150 2-295 16-435z" />
      <path fill="var(--clay)" d="M766 344c10 14 10 32 4 48-8-14-10-32-4-48z" />
      {/* Leaves close over the top of the trunk and trail off the crown */}
      <path fill="var(--bush)" d="M734-4c36 38 84 40 122 24 16 4 30 4 44 2v-56C840-30 786-24 734-4z" />
      <g stroke="var(--coast-ink)" strokeLinecap="round"><path strokeWidth="6" d="M690 74Q634 44 574 76" /><path strokeWidth="5" d="M744 26Q700-14 640 6m44-2-22-26" /></g>
      {[[576, 76, 84, 0], [592, 68, 44, 1], [614, 60, 14, 0], [642, 58, 62, 1], [642, 6, 98, 0], [664, -22, 78, 0], [668, 4, 40, 1],
        [758, 6, 16, 0], [790, 22, -8, 1], [812, 18, -28, 0], [848, 18, 6, 0], [876, 20, -30, 0], [820, 118, -34, 0], [818, 202, -20, 0], [582, 226, 40, 0], [572, 292, 30, 0]].map(([x, y, r, ink]) => (
        <path key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${r}) scale(.84)`} fill={ink ? 'var(--coast-ink)' : 'var(--bush)'} d="M0 0Q-26 24 7 99C-3 68 24 37 0 0Z" />
      ))}
      <Koala />
      {/* Signpost */}
      <path fill="var(--bark)" d="M556 298l14-2 5 216h-22z" />
      <g transform="rotate(-3 562 346)">
        <path fill="var(--rock)" d="M506 368h110l28-26v9l-26 28H508z" />
        <path fill="var(--sail)" d="M504 316h112l28 27-28 27H507z" />
        <text x="561" y="358" textAnchor="middle" fontSize="43" fontWeight="600" fill="var(--nf-lettering)" style={{ fontFamily: 'var(--font-lora), serif' }}>404</text>
      </g>
      <Kangaroo />
      <Wombat />
      {/* Wattle */}
      <g stroke="var(--coast-ink)" strokeWidth="5" strokeLinecap="round"><path d="M112 560Q172 494 154 440m6 28-34-12" /><path stroke="var(--bush)" d="M900 470Q862 474 846 512m14-22 6 34" /></g>
      {[[154, 440, 60], [162, 470, 96], [156, 488, -30], [138, 526, 64], [146, 512, -44], [880, 474, 60], [852, 500, 30], [890, 472, 10]].map(([x, y, r], i) => (
        <path key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${r}) scale(.7)`} fill={i % 2 || i > 4 ? 'var(--bush)' : 'var(--coast-ink)'} d="M0 0Q-26 24 7 99C-3 68 24 37 0 0Z" />
      ))}
      <g fill="var(--sun)">
        {[[154, 432], [138, 444], [124, 454], [170, 448], [110, 470], [846, 516], [866, 526], [848, 536], [886, 462], [868, 470]].map(([cx, cy]) => <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="8" />)}
      </g>
      <path fill="var(--cream)" d="M0 560V320h214c-8 44-92 46-124 90-28 42 2 92-90 150Z" />
    </svg>
  );
}
