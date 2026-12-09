import QRCode from 'qrcode';

export interface QrCardTimeRow {
  label: string;
  time: string;
  secondary?: string;
}

export interface QrCardData {
  url: string;
  appName: string;
  name: string;
  address?: string;
  scanLabel: string;
  times?: {
    heading: string;
    primaryLabel: string;
    secondaryLabel: string;
    rows: QrCardTimeRow[];
    footnote?: string;
  };
}

const WIDTH = 1200;
const PAD = 80;
const BRAND = '#0e8a5e';
const BRAND_DARK = '#0a6b49';
const INK = '#0f172a';
const MUTED = '#64748b';
const LINE = '#e2e8f0';
const FONT = '"Inter Variable", system-ui, -apple-system, "Segoe UI", sans-serif';

const font = (weight: number, size: number) => `${weight} ${size}px ${FONT}`;

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();
function loadImage(src: string) {
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      })
    );
  }
  return imageCache.get(src)!;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth || !line) {
      line = next;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;

  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export async function renderQrCard(data: QrCardData): Promise<HTMLCanvasElement> {
  await document.fonts?.ready;
  const [appIcon, centerLogo] = await Promise.all([
    loadImage('/icons/icon-512x512.png'),
    loadImage('/mosque.png'),
  ]);

  const measure = document.createElement('canvas').getContext('2d')!;
  const contentWidth = WIDTH - PAD * 2;

  measure.font = font(800, 60);
  const nameLines = wrapLines(measure, data.name, contentWidth, 3);
  measure.font = font(400, 30);
  const addressLines = data.address ? wrapLines(measure, data.address, contentWidth, 2) : [];

  const HEADER_H = 170;
  const QR_SIZE = 620;
  const QR_FRAME = 40;
  const rowH = 76;
  const hasSecondary = !!data.times?.rows.some((r) => r.secondary);

  let height = HEADER_H + 70;
  height += nameLines.length * 72;
  height += addressLines.length ? 16 + addressLines.length * 42 : 0;
  height += 56 + QR_SIZE + QR_FRAME * 2 + 40 + 50 + 40;
  if (data.times) {
    height += 50 + 56 + 60 + data.times.rows.length * rowH + (data.times.footnote ? 56 : 0);
  }
  height += 110;

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, WIDTH, height);

  const grad = ctx.createLinearGradient(0, 0, WIDTH, HEADER_H);
  grad.addColorStop(0, BRAND);
  grad.addColorStop(1, BRAND_DARK);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WIDTH, HEADER_H);

  const iconSize = 92;
  const iconY = (HEADER_H - iconSize) / 2;
  if (appIcon) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(PAD + iconSize / 2, iconY + iconSize / 2, iconSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.clip();
    ctx.drawImage(appIcon, PAD, iconY, iconSize, iconSize);
    ctx.restore();
  }
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.font = font(700, 40);
  ctx.fillText(data.appName, PAD + iconSize + 28, HEADER_H / 2 - 4);
  ctx.font = font(500, 28);
  ctx.globalAlpha = 0.85;
  ctx.fillText(new URL(data.url).host, PAD + iconSize + 28, HEADER_H / 2 + 38);
  ctx.globalAlpha = 1;

  let y = HEADER_H + 70;
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = font(800, 60);
  for (const line of nameLines) {
    y += 60;
    ctx.fillText(line, WIDTH / 2, y);
    y += 12;
  }
  if (addressLines.length) {
    y += 16;
    ctx.fillStyle = MUTED;
    ctx.font = font(400, 30);
    for (const line of addressLines) {
      y += 32;
      ctx.fillText(line, WIDTH / 2, y);
      y += 10;
    }
  }

  y += 56;
  const frameSize = QR_SIZE + QR_FRAME * 2;
  const frameX = (WIDTH - frameSize) / 2;
  roundRect(ctx, frameX, y, frameSize, frameSize, 36);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = BRAND;
  ctx.stroke();

  const qr = QRCode.create(data.url, { errorCorrectionLevel: 'H' });
  const count = qr.modules.size;
  const cell = QR_SIZE / count;
  const qrX = frameX + QR_FRAME;
  const qrY = y + QR_FRAME;
  ctx.fillStyle = INK;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.modules.get(r, c)) {
        ctx.fillRect(qrX + c * cell, qrY + r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }

  if (centerLogo) {
    const badge = QR_SIZE * 0.22;
    const bx = qrX + (QR_SIZE - badge) / 2;
    const by = qrY + (QR_SIZE - badge) / 2;
    roundRect(ctx, bx, by, badge, badge, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    const inset = badge * 0.12;
    ctx.drawImage(centerLogo, bx + inset, by + inset, badge - inset * 2, badge - inset * 2);
  }

  y += frameSize + 40;
  ctx.fillStyle = BRAND;
  ctx.font = font(700, 38);
  y += 38;
  ctx.fillText(data.scanLabel, WIDTH / 2, y);
  ctx.fillStyle = MUTED;
  ctx.font = font(400, 24);
  y += 40;
  ctx.fillText(data.url.replace(/^https?:\/\//, ''), WIDTH / 2, y);

  if (data.times) {
    y += 50;
    ctx.fillStyle = LINE;
    ctx.fillRect(PAD, y, contentWidth, 2);
    y += 56;
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = font(700, 36);
    ctx.fillText(data.times.heading, PAD, y);

    const colPrimary = hasSecondary ? WIDTH - PAD - 260 : WIDTH - PAD;
    const colSecondary = WIDTH - PAD;
    ctx.textAlign = 'right';
    ctx.fillStyle = MUTED;
    ctx.font = font(600, 24);
    ctx.fillText(data.times.primaryLabel.toUpperCase(), colPrimary, y);
    if (hasSecondary) ctx.fillText(data.times.secondaryLabel.toUpperCase(), colSecondary, y);
    y += 24;

    data.times.rows.forEach((row, i) => {
      const top = y + i * rowH;
      if (i % 2 === 0) {
        roundRect(ctx, PAD - 16, top, contentWidth + 32, rowH, 14);
        ctx.fillStyle = '#f1f5f4';
        ctx.fill();
      }
      const baseline = top + rowH / 2 + 12;
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.font = font(600, 34);
      ctx.fillText(row.label, PAD + 8, baseline);
      ctx.textAlign = 'right';
      ctx.font = font(500, 34);
      ctx.fillText(row.time || '—', colPrimary - 8, baseline);
      if (hasSecondary) {
        ctx.fillStyle = BRAND;
        ctx.font = font(700, 34);
        ctx.fillText(row.secondary || '—', colSecondary - 8, baseline);
      }
    });
    y += data.times.rows.length * rowH;

    if (data.times.footnote) {
      y += 50;
      ctx.textAlign = 'center';
      ctx.fillStyle = MUTED;
      ctx.font = font(400, 24);
      ctx.fillText(data.times.footnote, WIDTH / 2, y);
    }
  }

  ctx.fillStyle = BRAND;
  ctx.fillRect(0, height - 16, WIDTH, 16);

  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png')
  );
}

export function slugify(text: string) {
  return (
    text
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'mosque'
  );
}
