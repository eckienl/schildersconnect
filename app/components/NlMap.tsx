import Link from 'next/link';

/* Simplified outline of the Netherlands, drawn from real coordinates (equirectangular, lat 52.2).
   Cities sit at their real positions; each one links to its own page. */
const LAND = 'M8.6 450.0C9.4 443.3 31.5 441.3 33.1 436.0C34.7 430.7 19.8 422.7 18.4 418.0C17.0 413.3 19.4 413.7 24.5 408.0C29.6 402.3 45.4 389.7 49.0 384.0C52.7 378.3 42.9 378.3 46.6 374.0C50.3 369.7 63.5 364.0 71.1 358.0C78.7 352.0 87.0 343.3 91.9 338.0C96.8 332.7 96.0 332.0 100.5 326.0C105.0 320.0 112.6 310.3 118.9 302.0C125.2 293.7 132.6 287.7 138.5 276.0C144.4 264.3 150.6 245.7 154.5 232.0C158.3 218.3 159.8 204.7 161.8 194.0C163.9 183.3 164.5 178.3 166.7 168.0C169.0 157.7 172.4 138.0 175.3 132.0C178.2 126.0 179.4 131.0 183.9 132.0C188.4 133.0 196.9 138.7 202.3 138.0C207.6 137.3 210.6 130.7 215.7 128.0C220.9 125.3 226.6 125.3 232.9 122.0C239.2 118.7 249.2 113.3 253.7 108.0C258.2 102.7 256.2 96.3 259.9 90.0C263.6 83.7 269.1 76.0 275.8 70.0C282.6 64.0 292.2 58.0 300.3 54.0C308.5 50.0 315.6 48.0 324.8 46.0C334.0 44.0 344.2 43.7 355.5 42.0C366.7 40.3 379.4 37.3 392.3 36.0C405.1 34.7 423.9 30.3 432.7 34.0C441.5 37.7 439.9 52.0 445.0 58.0C450.1 64.0 457.6 65.0 463.4 70.0C469.1 75.0 476.8 78.3 479.3 88.0C481.7 97.7 480.9 116.3 478.1 128.0C475.2 139.7 471.9 147.0 462.1 158.0C452.3 169.0 426.8 182.7 419.2 194.0C411.7 205.3 411.3 219.3 416.8 226.0C422.3 232.7 445.0 229.7 452.3 234.0C459.7 238.3 459.5 244.7 460.9 252.0C462.3 259.3 464.8 270.3 460.9 278.0C457.0 285.7 443.9 289.7 437.6 298.0C431.3 306.3 429.9 320.3 422.9 328.0C416.0 335.7 403.3 339.7 395.9 344.0C388.6 348.3 387.6 352.3 378.8 354.0C370.0 355.7 352.0 352.7 343.2 354.0C334.4 355.3 329.1 358.3 326.1 362.0C323.0 365.7 321.8 371.0 324.8 376.0C327.9 381.0 339.1 384.0 344.5 392.0C349.8 400.0 354.5 414.0 356.7 424.0C359.0 434.0 360.8 442.7 357.9 452.0C355.1 461.3 344.0 471.3 339.6 480.0C335.1 488.7 334.9 498.3 331.0 504.0C327.1 509.7 314.4 508.0 316.3 514.0C318.1 520.0 338.9 533.0 342.0 540.0C345.1 547.0 336.1 550.7 334.6 556.0C333.2 561.3 336.5 569.3 333.4 572.0C330.4 574.7 323.0 571.7 316.3 572.0C309.5 572.3 297.9 576.7 293.0 574.0C288.1 571.3 285.4 563.0 286.8 556.0C288.3 549.0 297.3 542.7 301.6 532.0C305.8 521.3 316.7 500.7 312.6 492.0C308.5 483.3 284.8 484.3 277.0 480.0C269.3 475.7 272.5 467.3 266.0 466.0C259.5 464.7 245.4 477.0 237.8 472.0C230.2 467.0 224.7 443.3 220.6 436.0C216.6 428.7 218.6 429.3 213.3 428.0C208.0 426.7 194.7 428.7 188.8 428.0C182.9 427.3 181.2 422.3 177.7 424.0C174.3 425.7 172.2 437.3 167.9 438.0C163.6 438.7 157.7 428.7 152.0 428.0C146.3 427.3 138.9 430.3 133.6 434.0C128.3 437.7 123.4 447.3 120.1 450.0C116.9 452.7 119.3 446.0 114.0 450.0C108.7 454.0 96.0 468.7 88.3 474.0C80.5 479.3 77.4 481.7 67.4 482.0C57.4 482.3 38.0 481.3 28.2 476.0C18.4 470.7 7.8 456.7 8.6 450.0ZM174.1 124.0C175.3 126.7 180.2 128.7 183.9 126.0C187.5 123.3 194.5 114.3 196.1 108.0C197.8 101.7 195.1 90.7 193.7 88.0C192.2 85.3 190.4 88.3 187.5 92.0C184.7 95.7 178.8 104.7 176.5 110.0C174.3 115.3 172.8 121.3 174.1 124.0ZM198.6 78.0C199.2 79.0 204.3 74.7 208.4 72.0C212.5 69.3 221.5 64.0 223.1 62.0C224.7 60.0 221.3 59.3 218.2 60.0C215.1 60.7 208.0 63.0 204.7 66.0C201.4 69.0 198.0 77.0 198.6 78.0ZM226.8 52.0C229.4 52.0 238.0 48.3 245.2 46.0C252.3 43.7 263.6 40.0 269.7 38.0C275.8 36.0 281.5 35.0 281.9 34.0C282.3 33.0 278.3 31.0 272.1 32.0C266.0 33.0 252.3 37.7 245.2 40.0C238.0 42.3 232.3 44.0 229.2 46.0C226.2 48.0 224.1 52.0 226.8 52.0ZM285.6 36.0C288.5 36.7 300.5 34.7 306.5 34.0C312.4 33.3 320.1 33.3 321.2 32.0C322.2 30.7 317.9 26.3 312.6 26.0C307.3 25.7 293.8 28.3 289.3 30.0C284.8 31.7 282.8 35.3 285.6 36.0ZM340.8 28.0C342.8 29.0 350.6 30.3 355.5 30.0C360.4 29.7 369.8 27.3 370.2 26.0C370.6 24.7 362.4 22.3 357.9 22.0C353.4 21.7 346.1 23.0 343.2 24.0C340.4 25.0 338.7 27.0 340.8 28.0Z';
const WATER = 'M212.1 138.0C213.1 137.0 214.7 148.7 218.2 148.0C221.7 147.3 227.0 139.3 232.9 134.0C238.8 128.7 249.2 117.0 253.7 116.0C258.2 115.0 260.1 122.7 259.9 128.0C259.7 133.3 249.9 143.0 252.5 148.0C255.2 153.0 268.7 156.7 275.8 158.0C283.0 159.3 294.0 152.3 295.4 156.0C296.9 159.7 286.6 174.0 284.4 180.0C282.1 186.0 278.9 188.0 281.9 192.0C285.0 196.0 301.6 201.3 302.8 204.0C304.0 206.7 295.8 205.3 289.3 208.0C282.8 210.7 270.9 214.7 263.6 220.0C256.2 225.3 251.7 234.7 245.2 240.0C238.6 245.3 230.0 250.7 224.3 252.0C218.6 253.3 212.1 252.7 210.8 248.0C209.6 243.3 216.2 232.3 217.0 224.0C217.8 215.7 211.2 204.7 215.7 198.0C220.2 191.3 240.7 188.3 243.9 184.0C247.2 179.7 238.8 174.3 235.4 172.0C231.9 169.7 227.0 173.0 223.1 170.0C219.2 167.0 213.9 159.3 212.1 154.0C210.2 148.7 211.0 139.0 212.1 138.0ZM31.9 440.0C34.5 442.3 47.2 445.3 55.2 446.0C63.1 446.7 72.5 443.0 79.7 444.0C86.8 445.0 91.9 451.3 98.1 452.0C104.2 452.7 114.0 449.7 116.5 448.0C118.9 446.3 117.5 443.7 112.8 442.0C108.1 440.3 96.8 439.3 88.3 438.0C79.7 436.7 69.5 435.0 61.3 434.0C53.1 433.0 44.1 431.0 39.2 432.0C34.3 433.0 29.2 437.7 31.9 440.0ZM58.8 400.0C60.9 402.7 73.1 406.0 79.7 408.0C86.2 410.0 93.4 412.7 98.1 412.0C102.8 411.3 109.9 406.7 107.9 404.0C105.8 401.3 92.5 398.0 85.8 396.0C79.1 394.0 71.9 391.3 67.4 392.0C62.9 392.7 56.8 397.3 58.8 400.0Z';

type City = { name: string; slug: string; x: number; y: number; major: boolean; a: 'start' | 'middle' | 'end'; dx: number; dy: number };

/* Label positions are worked out so that no name ever runs over a dot (names in the display face). */
const CITIES: City[] = [
  { name: "Groningen", slug: 'groningen', x: 400.8, y: 80.0, major: true, a: 'end', dx: 0.0, dy: -10.0 },
  { name: "Leeuwarden", slug: 'leeuwarden', x: 306.5, y: 84.0, major: true, a: 'end', dx: -11.0, dy: 9.0 },
  { name: "Drachten", slug: 'drachten', x: 343.2, y: 102.0, major: false, a: 'start', dx: 9.0, dy: 8.2 },
  { name: "Heerenveen", slug: 'heerenveen', x: 321.2, y: 132.0, major: false, a: 'end', dx: 0.0, dy: 25.3 },
  { name: "Sneek", slug: 'sneek', x: 289.3, y: 118.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Assen", slug: 'assen', x: 399.6, y: 126.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Emmen", slug: 'emmen', x: 441.3, y: 168.0, major: false, a: 'end', dx: 0.0, dy: -9.0 },
  { name: "Hoogeveen", slug: 'hoogeveen', x: 389.8, y: 180.0, major: false, a: 'end', dx: 0.0, dy: -9.0 },
  { name: "Meppel", slug: 'meppel', x: 354.3, y: 184.0, major: false, a: 'start', dx: 0.0, dy: 25.3 },
  { name: "Zwolle", slug: 'zwolle', x: 342.0, y: 222.0, major: true, a: 'start', dx: 11.0, dy: 9.0 },
  { name: "Kampen", slug: 'kampen', x: 319.9, y: 212.0, major: false, a: 'start', dx: 9.0, dy: 0.2 },
  { name: "Deventer", slug: 'deventer', x: 350.6, y: 274.0, major: false, a: 'middle', dx: 0.0, dy: -9.0 },
  { name: "Almelo", slug: 'almelo', x: 411.9, y: 252.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Hengelo", slug: 'hengelo', x: 427.8, y: 270.0, major: false, a: 'end', dx: 0.0, dy: 25.3 },
  { name: "Enschede", slug: 'enschede', x: 440.1, y: 280.0, major: true, a: 'end', dx: 0.0, dy: 28.0 },
  { name: "Emmeloord", slug: 'emmeloord', x: 300.3, y: 182.0, major: false, a: 'end', dx: 0.0, dy: -9.0 },
  { name: "Lelystad", slug: 'lelystad', x: 266.0, y: 220.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Almere", slug: 'almere', x: 234.1, y: 250.0, major: false, a: 'end', dx: 0.0, dy: -9.0 },
  { name: "Apeldoorn", slug: 'apeldoorn', x: 327.3, y: 282.0, major: false, a: 'start', dx: 0.0, dy: 25.3 },
  { name: "Harderwijk", slug: 'harderwijk', x: 284.4, y: 256.0, major: false, a: 'start', dx: 9.0, dy: 8.2 },
  { name: "Ede", slug: 'ede', x: 290.5, y: 316.0, major: false, a: 'middle', dx: 0.0, dy: -9.0 },
  { name: "Arnhem", slug: 'arnhem', x: 318.7, y: 328.0, major: true, a: 'start', dx: 6.0, dy: 32.0 },
  { name: "Nijmegen", slug: 'nijmegen', x: 313.8, y: 356.0, major: false, a: 'start', dx: 9.0, dy: 8.2 },
  { name: "Doetinchem", slug: 'doetinchem', x: 367.7, y: 330.0, major: false, a: 'start', dx: 9.0, dy: 8.2 },
  { name: "Utrecht", slug: 'utrecht', x: 223.1, y: 306.0, major: true, a: 'middle', dx: 0.0, dy: 28.0 },
  { name: "Amersfoort", slug: 'amersfoort', x: 256.2, y: 292.0, major: false, a: 'middle', dx: 0, dy: -10 },
  { name: "Hilversum", slug: 'hilversum', x: 230.5, y: 280.0, major: false, a: 'middle', dx: 0, dy: -10 },
  { name: "Veenendaal", slug: 'veenendaal', x: 277.0, y: 318.0, major: false, a: 'end', dx: 0.0, dy: 25.3 },
  { name: "Amsterdam", slug: 'amsterdam', x: 196.1, y: 250.0, major: true, a: 'end', dx: 0.0, dy: -14.0 },
  { name: "Haarlem", slug: 'haarlem', x: 164.3, y: 248.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Alkmaar", slug: 'alkmaar', x: 177.7, y: 198.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Den Helder", slug: 'den-helder', x: 179.0, y: 132.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Hoorn", slug: 'hoorn', x: 215.7, y: 196.0, major: false, a: 'start', dx: 9.0, dy: 8.2 },
  { name: "Hoofddorp", slug: 'hoofddorp', x: 170.4, y: 264.0, major: false, a: 'end', dx: -9.0, dy: 10.2 },
  { name: "Leiden", slug: 'leiden', x: 145.9, y: 292.0, major: false, a: 'end', dx: 0.0, dy: -9.0 },
  { name: "Den Haag", slug: 'den-haag', x: 122.6, y: 308.0, major: true, a: 'end', dx: -11.0, dy: 9.0 },
  { name: "Delft", slug: 'delft', x: 129.9, y: 322.0, major: false, a: 'end', dx: 0.0, dy: 25.3 },
  { name: "Zoetermeer", slug: 'zoetermeer', x: 145.9, y: 312.0, major: false, a: 'end', dx: -9.0, dy: -13.0 },
  { name: "Gouda", slug: 'gouda', x: 172.8, y: 322.0, major: false, a: 'start', dx: 0.0, dy: 25.3 },
  { name: "Alphen aan den Rijn", slug: 'alphen-aan-den-rijn', x: 166.7, y: 298.0, major: false, a: 'end', dx: -6.0, dy: -17.0 },
  { name: "Rotterdam", slug: 'rotterdam', x: 144.6, y: 340.0, major: true, a: 'end', dx: 0.0, dy: 28.0 },
  { name: "Dordrecht", slug: 'dordrecht', x: 167.9, y: 362.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Middelburg", slug: 'middelburg', x: 38.0, y: 424.0, major: true, a: 'start', dx: -6.0, dy: -10.0 },
  { name: "Vlissingen", slug: 'vlissingen', x: 33.1, y: 436.0, major: false, a: 'start', dx: 0.0, dy: -21.0 },
  { name: "Terneuzen", slug: 'terneuzen', x: 65.0, y: 458.0, major: false, a: 'start', dx: 9.0, dy: 8.2 },
  { name: "Breda", slug: 'breda', x: 181.4, y: 406.0, major: false, a: 'end', dx: 0.0, dy: -9.0 },
  { name: "Roosendaal", slug: 'roosendaal', x: 143.4, y: 418.0, major: false, a: 'end', dx: 0.0, dy: -9.0 },
  { name: "Bergen op Zoom", slug: 'bergen-op-zoom', x: 121.4, y: 426.0, major: false, a: 'start', dx: 0.0, dy: 25.3 },
  { name: "Tilburg", slug: 'tilburg', x: 219.4, y: 412.0, major: false, a: 'end', dx: 0.0, dy: 25.3 },
  { name: "'s-Hertogenbosch", slug: 's-hertogenbosch', x: 245.2, y: 386.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Oss", slug: 'oss', x: 272.1, y: 372.0, major: false, a: 'end', dx: 0.0, dy: -9.0 },
  { name: "Eindhoven", slug: 'eindhoven', x: 267.2, y: 436.0, major: true, a: 'end', dx: -11.0, dy: 9.0 },
  { name: "Helmond", slug: 'helmond', x: 289.3, y: 428.0, major: false, a: 'start', dx: 9.0, dy: 8.2 },
  { name: "Venlo", slug: 'venlo', x: 351.8, y: 450.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Roermond", slug: 'roermond', x: 329.7, y: 486.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Sittard", slug: 'sittard', x: 315.0, y: 524.0, major: false, a: 'end', dx: -9.0, dy: 8.2 },
  { name: "Maastricht", slug: 'maastricht', x: 293.0, y: 554.0, major: true, a: 'end', dx: -11.0, dy: 9.0 },
  { name: "Heerlen", slug: 'heerlen', x: 328.5, y: 546.0, major: false, a: 'start', dx: 9.0, dy: 8.2 },
];

const DEPTH = [10, 8, 6, 4, 2];

export function NlMap({ hrefFor = (slug: string) => `/schilders/${slug}` }: { hrefFor?: (slug: string) => string }) {
  return (
    <svg className="nl-map" viewBox="-10 -10 500 620" role="img" aria-label="Kaart van Nederland met plaatsen waar je een schilder vindt">
      <defs>
        <linearGradient id="nl-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a5596" />
          <stop offset="0.55" stopColor="#1d3f75" />
          <stop offset="1" stopColor="#163262" />
        </linearGradient>
        <radialGradient id="nl-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f26a1b" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f26a1b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="nl-shadow" cx="250" cy="560" rx="210" ry="26" />
      <g className="nl-depth" aria-hidden="true">
        {DEPTH.map((d) => <path key={d} d={LAND} transform={`translate(0 ${d})`} />)}
      </g>
      <path className="nl-land" d={LAND} fill="url(#nl-top)" />
      <path className="nl-water" d={WATER} />
      <path className="nl-rim" d={LAND} />
      {CITIES.map((c, i) => (
        <Link key={c.slug} href={hrefFor(c.slug)} className={c.major ? 'nl-city major' : 'nl-city'} aria-label={`Schilder in ${c.name}`} style={{ ['--i' as any]: i }}>
          <circle className="nl-hit" cx={c.x} cy={c.y} r={11} />
          {c.major && <circle className="nl-halo" cx={c.x} cy={c.y} r={16} fill="url(#nl-glow)" />}
          {c.major && <circle className="nl-pulse" cx={c.x} cy={c.y} r={6} />}
          <circle className="nl-dot" cx={c.x} cy={c.y} r={c.major ? 5.5 : 3.5} />
          <text x={c.x + c.dx} y={c.y + c.dy} textAnchor={c.a}>{c.name}</text>
        </Link>
      ))}
    </svg>
  );
}
