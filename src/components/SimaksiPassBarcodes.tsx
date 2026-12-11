import { useMemo } from 'react';
import QRCode from 'qrcode';

// Standard Code-39 character patterns (9 elements: bar, space, bar, space, bar, space, bar, space, bar; n=narrow, w=wide)
const CODE39_MAP: Record<string, string> = {
  '0': 'nnnwwnwnn',
  '1': 'wnnwnnnnw',
  '2': 'nnwwnnnnw',
  '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn',
  '6': 'nnwwwnnnn',
  '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn',
  '9': 'nnwwnnwnn',
  A: 'wnnnnwnnw',
  B: 'nnwnnwnnw',
  C: 'wnwnnwnnn',
  D: 'nnnnwwnnw',
  E: 'wnnnwwnnn',
  F: 'nnwnwwnnn',
  G: 'nnnnnwwnw',
  H: 'wnnnnwwnn',
  I: 'nnwnnwwnn',
  J: 'nnnnwwwnn',
  K: 'wnnnnnnww',
  L: 'nnwnnnnww',
  M: 'wnwnnnnwn',
  N: 'nnnnwnnww',
  O: 'wnnnwnnwn',
  P: 'nnwnwnnwn',
  Q: 'nnnnnnwww',
  R: 'wnnnnnwwn',
  S: 'nnwnnnwwn',
  T: 'nnnnwnwwn',
  U: 'wwnnnnnnw',
  V: 'nwwnnnnnw',
  W: 'wwwnnnnnn',
  X: 'nwnnwnnnw',
  Y: 'wwnnwnnnn',
  Z: 'nwwnwnnnn',
  '-': 'nwnnnnwnw',
  '.': 'wwnnnnwnn',
  ' ': 'nwwnnnwnn',
  '*': 'nwnnwnwnn',
};

export function QrCodeSvg({ payload, size = 96 }: { payload: string; size?: number }) {
  const { modules, moduleCount } = useMemo(() => {
    const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const grid: boolean[] = [];
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        grid.push(Boolean(qr.modules.get(r, c)));
      }
    }
    return { modules: grid, moduleCount: count };
  }, [payload]);

  const quietZone = 2;
  const viewSize = moduleCount + quietZone * 2;

  return (
    <div className="bg-white p-1.5 rounded-xl border border-[#16302B]/20 inline-block shrink-0">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        role="img"
        aria-label={`QR Code verifikasi ${payload}`}
        shapeRendering="crispEdges"
      >
        <rect x="0" y="0" width={viewSize} height={viewSize} fill="#FFFFFF" />
        {modules.map((dark, idx) => {
          if (!dark) return null;
          const x = (idx % moduleCount) + quietZone;
          const y = Math.floor(idx / moduleCount) + quietZone;
          return <rect key={idx} x={x} y={y} width={1} height={1} fill="#16302B" />;
        })}
      </svg>
    </div>
  );
}

export function Code39BarcodeSvg({ code }: { code: string }) {
  const normalized = `*${code
    .toUpperCase()
    .replace(/[^0-9A-Z.\- ]/g, '-')}*`;

  const { bars, totalWidth } = useMemo(() => {
    const narrow = 2;
    const wide = 5;
    const interCharGap = 2;
    const rects: { x: number; w: number }[] = [];
    let cursorX = 8;

    for (const ch of normalized) {
      const pattern = CODE39_MAP[ch] ?? CODE39_MAP['-'];
      for (let i = 0; i < pattern.length; i++) {
        const w = pattern[i] === 'w' ? wide : narrow;
        const isBar = i % 2 === 0;
        if (isBar) {
          rects.push({ x: cursorX, w });
        }
        cursorX += w;
      }
      cursorX += interCharGap;
    }

    return { bars: rects, totalWidth: cursorX + 6 };
  }, [normalized]);

  return (
    <div className="bg-white rounded-xl border border-[#16302B]/20 px-3 py-2 inline-flex flex-col items-center">
      <svg
        viewBox={`0 0 ${totalWidth} 48`}
        className="w-full max-w-[260px] h-11"
        role="img"
        aria-label={`Barcode registrasi ${code}`}
        shapeRendering="crispEdges"
      >
        <rect x="0" y="0" width={totalWidth} height="48" fill="#FFFFFF" />
        {bars.map((bar, idx) => (
          <rect key={idx} x={bar.x} y={2} width={bar.w} height={44} fill="#16302B" />
        ))}
      </svg>
      <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.22em] text-[#16302B] mt-1">
        {code}
      </span>
    </div>
  );
}
