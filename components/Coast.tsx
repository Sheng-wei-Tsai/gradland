/** Original coastal scene. All colours follow the day/night palette. */
export default function Coast() {
  return (
    <svg className="coast-art" viewBox="0 0 900 560" aria-hidden="true" fill="none">
      <circle cx="536" cy="225" r="156" fill="var(--sun)" />
      <g fill="var(--cream)">
        <path d="M309 170h186q-8-7-40-8-9-18-32-13-28-36-64 5-20-4-29 9zM577 109h151q-6-6-34-7-19-28-50-5-20-7-32 6z" />
        <path d="M535 255h236v5H535zM245 220h183v4H245z" />
      </g>
      <g stroke="var(--coast-ink)" strokeWidth="3.5" strokeLinecap="round">
        <path d="M273 132q19-4 29 10 4-19 23-25m-1-34q14-3 22 7 2-11 15-15m-2 46q10 0 14 8 4-10 14-10"/>
      </g>
      <path fill="var(--mist)" d="M183 318q38-14 67-11c66 6 88-38 146-29s72 7 105-7c71-30 86 9 157-29l242-78v203H177z" />
      <path fill="var(--distant)" d="M85 357q58-28 90-23c88 12 87-15 144-18s62-13 96-10l59 3q73-42 140-30l286-107v184z" />
      <path fill="var(--sea)" d="M70 357c120-5 153-15 282-21l78-4-71-5 136-4 405-11v248H0z"/>
      <path fill="var(--surf)" d="M86 352q64-6 111-7l129-16 170-6-126 7 80 2-150 9-108 10zM320 364l97-6 64 1-49 3zM128 384l98-6-30 5zM270 414l147-6-53 5zM491 385l75-2-36 4z"/>
      <g fill="var(--sun)" opacity=".8">
        <path d="M496 329h98l-34 4h-48zm-43 10h109l-21 4h-65zm42 8h103l-80 5zm-40 11h83l-44 4zm41 8h63l-35 3z" />
      </g>
      {/* Sandstone cliffs, lighthouse and keeper's cottage */}
      <path fill="var(--rock)" d="M478 318l36-14 17-3 42-42 79-29 80-8 168 41v138l-240-45-25-24-39-11z"/>
      <path fill="var(--clay)" d="M541 301l52-35 39-9-39 55 7-30zm85 10 56-62 41-4-55 88 6-36-31 27zm-128 5 39-9-7 9z"/>
      <path fill="var(--bush)" d="M521 301l38-38 9-1q23-27 54-24l35-18 42 5q22-22 62-16l139-39v107l-172-15-53-13-77 16-29 21z"/>
      <path fill="var(--coast-ink)" d="M640 251q55-33 92-22 33-31 76-33l92-43v137l-132-21-77-24z"/>
      <g transform="translate(625 117)">
        <path d="M-12 122 0 40h25l13 78z" fill="var(--sail)"/>
        <path d="M14 40h11l13 78-18 2z" fill="var(--sand)"/>
        <path d="M-4 40h33v9H-4zM3 20h19v19H3z" fill="var(--coast-ink)"/>
        <path d="M6 23h12v13H6z" fill="var(--sun)"/>
        <path d="M-3 20 12 8l16 12zM-4 37h33v5H-4z" fill="var(--clay)"/>
        <path d="M12 0v12M6 60v8M5 83v8M3 109v11" stroke="var(--coast-ink)" strokeWidth="3"/>
        <path d="M36 96h58v18l-58 5z" fill="var(--sail)"/>
        <path d="m30 98 15-16h36l17 16z" fill="var(--clay)"/>
        <path d="M46 104h6v12h-6zm19-2h7v8h-7zm14 0h7v8h-7z" fill="var(--coast-ink)"/>
      </g>
      <path fill="var(--sand)" d="M900 342q-251-25-365 69c-104 86-365 9-509 128l61 21h813z"/>
      <path fill="var(--surf)" d="M135 493q70-45 219-46t217-64c-95 95-252 43-436 110z"/>
      <g transform="translate(282 301)">
        <path d="M9 83 52 5v78zM58 83V27l28 56z" fill="var(--sail)"/>
        <path d="M58 83V27l9 56z" fill="var(--rock)"/>
        <path d="M1 88h92l-13 12H16z" fill="var(--coast-ink)"/>
        <path d="m52 6-18 6 18 4z" fill="var(--clay)"/>
        <path stroke="var(--surf)" strokeWidth="3" d="M-15 102H85m-46 6h73"/>
      </g>
      {/* Layered headland and coastal gums */}
      <path fill="var(--rock)" d="M0 560q67-68 214-68c271 0 365-92 482-174q79-49 204-46v288z"/>
      <path fill="var(--clay)" d="M277 534q163-33 238-77l117-74-46 61 91-55-62 125z"/>
      <path fill="var(--bush)" d="M114 560q53-23 113-24 39-22 96-16 23-22 73-22l73-33q69-40 126-43l134-95q77-56 171-47v280z"/>
      <path fill="var(--coast-ink)" d="M310 560q89-42 147-37 72-59 148-54l75-63 220-95v249z"/>
      <g stroke="var(--coast-ink)" strokeLinecap="round">
        <path strokeWidth="12" d="M935 43Q819 153 849 345M846 233Q812 136 760 117"/>
        <path strokeWidth="5" d="M900 63Q857 95 773 53m88 94q30-48 72-42m-103 82-92-14m152-92-44-72M586 556Q648 421 586 370m12 59-75-23"/>
      </g>
      {[ [771,53,110], [804,68,78], [838,77,40], [859,43,98], [881,84,28], [893,103,-13],
        [763,117,63],[785,135,34],[755,175,86],[780,178,29],[820,186,-8],[878,128,-27],
        [591,380,58],[600,407,21],[580,421,78],[611,464,-20],[533,409,56],[624,519,51],
      ].map(([x,y,r],i) => (
        <path key={i} transform={`translate(${x} ${y}) rotate(${r})`} fill={i%3 === 0 ? 'var(--bush)' : 'var(--coast-ink)'}
          d="M0 0Q-26 24 7 99C-3 68 24 37 0 0Z"/>
      ))}
      <path fill="var(--cream)" d="M0 560V240h344c0 69-116 69-177 113-69 50 19 113-167 207Z"/>
      {/* Sulphur-crested cockatoo */}
      <path d="M628 547q154-114 284-87" stroke="var(--bark)" strokeWidth="19" strokeLinecap="round"/>
      <path d="M806 429l75 105-85-53-31-38z" fill="var(--sand)"/>
      <path fill="var(--sun)" d="M701 291q75-5 96-56-1 38-38 55 25-6 43-21-11 36-64 44z"/>
      <path fill="var(--sail)" d="M701 349c-40-12-30-65 11-67 39-2 35 39 63 57 43 26 49 96 50 112l-68 7c-37-1-68-46-56-109z"/>
      <path fill="var(--sand)" d="M706 355q28-6 32-29-2 33-36 48zm39 7q-35 59 90 115l-15-60z"/>
      <path fill="var(--sail)" d="M738 364c9-40 68-23 85 52l14 43-29-18 6 12q-79-41-76-89"/>
      <path fill="var(--bark)" d="M685 311q-30 5-16 35l9-16 11 5z"/>
      <circle cx="703" cy="309" r="8" fill="var(--sand)"/><circle cx="703" cy="309" r="4.8" fill="var(--bark)"/>
      <circle cx="704" cy="308" r="1.6" fill="var(--sail)"/>
      <path d="m740 451 6 19-9 6m32-21 4 11-7 5" stroke="var(--bark)" strokeWidth="6" strokeLinecap="round"/>
      <g fill="var(--sun)">
        {[[531,401],[551,393],[565,411],[494,449],[521,448],[857,505],[887,519],[873,536]].map(([cx,cy]) =>
          <circle key={cx} cx={cx} cy={cy} r="8" />)}
      </g>
    </svg>
  );
}
