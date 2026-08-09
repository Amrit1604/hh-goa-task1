import { getProcessedPhotoCanvas } from './duotone';
import { drawGenerativeBackground } from './generative';
import type { ThemeConfig } from './themes';
import QRCode from 'qrcode';

export type Mode = 'pfp' | 'card';

export type CropState = {
  x: number;
  y: number;
  scale: number;
  focusX?: number;
  focusY?: number;
};

export type PhotoAsset = {
  image: HTMLImageElement;
  crop: CropState;
};

export async function composeCanvas(options: {
  canvas: HTMLCanvasElement;
  mode: Mode;
  theme: ThemeConfig;
  title: string;
  subtitle: string;
  name: string;
  teamName?: string;
  stack: string;
  shipping: string;
  enableDuotone: boolean;
  isFastPreview?: boolean;
  photos: PhotoAsset[];
}) {
  const {
    canvas,
    mode,
    theme,
    title,
    subtitle,
    name,
    teamName,
    stack,
    shipping,
    enableDuotone,
    isFastPreview = false,
    photos
  } = options;

  const width = 1080;
  const height = mode === 'pfp' ? 1080 : 1350;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const seed = `${name}-${stack}-${shipping}-${theme.id}`;
  
  const [goaBgImg, treesBgImg] = await Promise.all([
    loadImageAsset('/goa.png'),
    loadImageAsset('/trees.png')
  ]);

  drawBackground(ctx, width, height, theme, goaBgImg, treesBgImg);
  drawGenerativeBackground(ctx, width, height, theme, seed);

  if (mode === 'pfp') {
    renderPfpLayout(ctx, width, height, theme, photos[0], name, title, enableDuotone, isFastPreview, seed);
    return;
  }

  drawTopRibbonTab(ctx, width, theme);
  drawHeaderWordmark(ctx, width, theme);

  const heroY = 238;
  const heroH = photos.length > 1 ? 480 : 490;

  if (photos.length <= 1) {
    drawSinglePhotoHero(ctx, width, heroY, heroH, theme, photos[0], enableDuotone, isFastPreview, seed);
    drawCollectibleDecorations(ctx, width, heroY, theme);
  } else {
    drawSquadPhotoHero(ctx, width, heroY, heroH, theme, photos, enableDuotone, isFastPreview, seed);
  }

  const hasTeam = Boolean(teamName && teamName.trim());
  const nameBoxY = heroY + heroH + 20;
  drawNamePlateAndStack(ctx, width, nameBoxY, name, stack, teamName, theme);

  const statStripY = hasTeam ? nameBoxY + 255 : nameBoxY + 225;
  await drawStatStrip3Column(ctx, width, statStripY, theme, title, shipping, seed, name, stack, teamName);

  const footerY = height - 115;
  drawFooterBanner(ctx, width, footerY, theme);
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: ThemeConfig,
  goaImg?: HTMLImageElement | null,
  treesImg?: HTMLImageElement | null
) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#07130e');
  gradient.addColorStop(0.5, '#0f4a2e');
  gradient.addColorStop(1, '#07130e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Blend Goa Beach Sunset Illustration into card canvas background
  if (goaImg) {
    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.drawImage(goaImg, 0, height - 980, width, 980);

    // Fade top edge of sunset scenery into dark green
    const fadeGrad = ctx.createLinearGradient(0, height - 980, 0, height - 550);
    fadeGrad.addColorStop(0, '#07130e');
    fadeGrad.addColorStop(0.6, 'rgba(7, 19, 14, 0.4)');
    fadeGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = fadeGrad;
    ctx.fillRect(0, height - 980, width, 450);
    ctx.restore();
  }

  // Blend palm tree silhouettes and flower details from trees.png
  if (treesImg) {
    ctx.save();
    ctx.globalAlpha = 0.20;
    ctx.drawImage(treesImg, 0, 0, width, height);
    ctx.restore();
  }

  ctx.save();
  ctx.lineWidth = 16;
  ctx.strokeStyle = theme.outline;
  roundRect(ctx, 16, 16, width - 32, height - 32, 40);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.strokeStyle = theme.secondary;
  roundRect(ctx, 32, 32, width - 64, height - 64, 30);
  ctx.stroke();
  ctx.restore();
}

function loadImageAsset(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawTopRibbonTab(ctx: CanvasRenderingContext2D, width: number, theme: ThemeConfig) {
  ctx.save();
  const tabW = 240;
  const tabH = 76;
  const tabX = (width - tabW) / 2;

  ctx.fillStyle = theme.primary;
  ctx.beginPath();
  ctx.moveTo(tabX, 0);
  ctx.lineTo(tabX + tabW, 0);
  ctx.lineTo(tabX + tabW - 20, tabH);
  ctx.lineTo(tabX + 20, tabH);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = theme.secondary;
  ctx.font = '900 19px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌴 HH GOA 🌴', width / 2, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px Inter, sans-serif';
  ctx.fillText('2026', width / 2, 58);
  ctx.restore();
}

function drawHeaderWordmark(ctx: CanvasRenderingContext2D, width: number, theme: ThemeConfig) {
  ctx.save();
  const y = 142;

  drawPostageStamp(ctx, 55, 50);
  drawCircularBadgeStamp(ctx, width - 135, 95);

  ctx.textAlign = 'center';

  // HACKER HOUSE - kept together as the primary phrase
  ctx.font = `900 62px ${theme.titleFont}`;
  ctx.fillStyle = theme.text;
  ctx.fillText('HACKER HOUSE', width / 2 - 70, y);

  // Devanagari "गोवा" in hot pink placed after HACKER HOUSE
  ctx.fillStyle = theme.primary;
  ctx.font = '900 64px "Noto Sans Devanagari", sans-serif, Georgia';
  ctx.fillText('गोवा', width / 2 + 285, y + 4);

  // Subtext Date Ribbon
  ctx.fillStyle = theme.secondary;
  ctx.font = `900 20px ${theme.bodyFont}`;
  ctx.fillText('✦ GOA, INDIA • OCT 28–31, 2026 ✦', width / 2, y + 40);

  ctx.restore();
}

function drawPostageStamp(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.1);

  ctx.fillStyle = '#f7cf3b';
  ctx.strokeStyle = '#0f4a2e';
  ctx.lineWidth = 3;
  roundRect(ctx, 0, 0, 105, 125, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f4a2e';
  ctx.fillRect(8, 8, 89, 82);

  ctx.fillStyle = '#f7cf3b';
  ctx.beginPath();
  ctx.arc(52.5, 72, 28, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#e8177d';
  ctx.font = '900 14px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOA', 52.5, 32);
  ctx.fillText('INDIA', 52.5, 48);

  ctx.fillStyle = '#0f4a2e';
  ctx.font = '900 13px Inter, sans-serif';
  ctx.fillText('OCT 28-31', 52.5, 110);
  ctx.restore();
}

function drawCircularBadgeStamp(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.strokeStyle = '#f7cf3b';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.stroke();

  // Enlarged palm tree icon in top right stamp
  ctx.fillStyle = '#f7cf3b';
  ctx.font = '900 36px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌴', 0, 4);

  ctx.fillStyle = '#f7cf3b';
  ctx.font = '900 13px Inter, sans-serif';
  drawCurvedText(ctx, 'BUILD IN GOA • SHIP FROM PARADISE •', 0, 0, 42, -Math.PI / 2);
  ctx.restore();
}

function drawSinglePhotoHero(
  ctx: CanvasRenderingContext2D,
  width: number,
  y: number,
  height: number,
  theme: ThemeConfig,
  photo?: PhotoAsset,
  enableDuotone = true,
  isFastPreview = false,
  seed = 'hhgoa'
) {
  ctx.save();
  const centerX = width / 2;
  const centerY = y + height / 2 - 10;

  if (theme.frameShape === 'circle') {
    const radius = 260;

    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 22, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = theme.secondary;
    ctx.font = '900 20px Inter, monospace, sans-serif';
    drawCurvedText(
      ctx,
      'HACKER HOUSE GOA 2026 • BUILD IN GOA • SHIP FROM PARADISE • ',
      centerX,
      centerY,
      radius + 10,
      -Math.PI / 2
    );

    ctx.lineWidth = 8;
    ctx.strokeStyle = theme.primary;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = theme.panel;
    ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
    drawGenerativeBackground(ctx, width, height, theme, seed);

    if (photo) {
      const processedCanvas = getProcessedPhotoCanvas({
        image: photo.image,
        crop: photo.crop,
        width: radius * 2,
        height: radius * 2,
        palette: theme.duotone,
        enableDuotone,
        isFastPreview
      });
      ctx.drawImage(processedCanvas, centerX - radius, centerY - radius, radius * 2, radius * 2);
    } else {
      drawProceduralSampleAvatar(ctx, centerX - radius, centerY - radius, radius * 2, radius * 2, theme);
    }
  } else {
    // Wide Landscape Frame for Group Photos / Hexagon Mode
    const boxW = 620;
    const boxH = 460;
    const boxX = centerX - boxW / 2;
    const boxY = centerY - boxH / 2;

    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 6;
    roundRect(ctx, boxX - 10, boxY - 10, boxW + 20, boxH + 20, 32);
    ctx.stroke();

    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 8;
    roundRect(ctx, boxX, boxY, boxW, boxH, 24);
    ctx.stroke();
    ctx.clip();

    ctx.fillStyle = theme.panel;
    ctx.fillRect(boxX, boxY, boxW, boxH);
    drawGenerativeBackground(ctx, width, height, theme, seed);

    if (photo) {
      const processedCanvas = getProcessedPhotoCanvas({
        image: photo.image,
        crop: photo.crop,
        width: boxW,
        height: boxH,
        palette: theme.duotone,
        enableDuotone,
        isFastPreview
      });
      ctx.drawImage(processedCanvas, boxX, boxY, boxW, boxH);
    } else {
      drawProceduralSampleAvatar(ctx, boxX, boxY, boxW, boxH, theme);
    }
  }

  ctx.restore();
}

function drawProceduralSampleAvatar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  theme: ThemeConfig
) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.fillStyle = theme.secondary;
  ctx.beginPath();
  ctx.arc(cx, cy - 30, 70, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx, cy + 110, 130, 90, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DROP OR TAP PHOTO', cx, cy + 170);

  ctx.restore();
}

function drawSquadPhotoHero(
  ctx: CanvasRenderingContext2D,
  width: number,
  y: number,
  height: number,
  theme: ThemeConfig,
  photos: PhotoAsset[],
  enableDuotone = true,
  isFastPreview = false,
  seed = 'hhgoa'
) {
  ctx.save();
  const count = Math.min(photos.length, 4);

  if (count === 2) {
    const radius = 175;
    const centers = [
      { x: width / 2 - 200, y: y + height / 2 },
      { x: width / 2 + 200, y: y + height / 2 }
    ];

    centers.forEach((c, idx) => {
      ctx.save();
      ctx.strokeStyle = idx === 0 ? theme.primary : theme.secondary;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.clip();

      ctx.fillStyle = theme.panel;
      ctx.fillRect(c.x - radius, c.y - radius, radius * 2, radius * 2);
      drawGenerativeBackground(ctx, width, height, theme, `${seed}-${idx}`);

      const processedCanvas = getProcessedPhotoCanvas({
        image: photos[idx].image,
        crop: photos[idx].crop,
        width: radius * 2,
        height: radius * 2,
        palette: theme.duotone,
        enableDuotone,
        isFastPreview
      });
      ctx.drawImage(processedCanvas, c.x - radius, c.y - radius, radius * 2, radius * 2);
      ctx.restore();
    });
  } else {
    const size = 200;
    const gap = 30;
    const cols = 2;
    const startX = width / 2 - size - gap / 2;
    const startY = y + 20;

    for (let i = 0; i < count; i += 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = startX + col * (size + gap) + size / 2;
      const cy = startY + row * (size + gap) + size / 2;

      ctx.save();
      ctx.strokeStyle = [theme.primary, theme.secondary, theme.accent, theme.primary][i];
      ctx.lineWidth = 6;
      roundRect(ctx, cx - size / 2, cy - size / 2, size, size, 24);
      ctx.stroke();
      ctx.clip();

      ctx.fillStyle = theme.panel;
      ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
      drawGenerativeBackground(ctx, width, height, theme, `${seed}-${i}`);

      const processedCanvas = getProcessedPhotoCanvas({
        image: photos[i].image,
        crop: photos[i].crop,
        width: size,
        height: size,
        palette: theme.duotone,
        enableDuotone,
        isFastPreview
      });
      ctx.drawImage(processedCanvas, cx - size / 2, cy - size / 2, size, size);
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawCollectibleDecorations(ctx: CanvasRenderingContext2D, width: number, y: number, theme: ThemeConfig) {
  ctx.save();

  // Left Side: Retro Official Ticket Badge (Replaces BUILD SHIP REPEAT post)
  const leftX = 55;
  const leftY = y + 175;

  ctx.save();
  ctx.translate(leftX, leftY);
  ctx.rotate(-0.06);

  ctx.fillStyle = theme.primary;
  ctx.strokeStyle = theme.secondary;
  ctx.lineWidth = 3;
  roundRect(ctx, 0, 0, 110, 140, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.secondary;
  ctx.font = '900 13px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌴 HH GOA 🌴', 55, 26);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 18px Inter, sans-serif';
  ctx.fillText('OFFICIAL', 55, 52);
  ctx.fillText('BUILDER', 55, 72);

  ctx.fillStyle = theme.secondary;
  ctx.font = '900 11px Inter, sans-serif';
  ctx.fillText('OCT 28–31', 55, 102);
  ctx.fillText('2026', 55, 120);
  ctx.restore();

  // Right Side: Retro Sunset Palm Emblem (Replaces MINI HOUSE)
  const rightX = width - 165;
  const rightY = y + 180;

  ctx.save();
  ctx.translate(rightX, rightY);

  ctx.fillStyle = '#07130e';
  ctx.strokeStyle = theme.secondary;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(55, 65, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = theme.primary;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(55, 65, 50, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = theme.secondary;
  ctx.font = '900 24px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌴', 55, 55);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 12px Inter, sans-serif';
  ctx.fillText('PARADISE', 55, 76);

  ctx.fillStyle = theme.primary;
  ctx.font = '900 10px Inter, sans-serif';
  ctx.fillText('GOA 2026', 55, 94);
  ctx.restore();

  ctx.restore();
}

function drawNamePlateAndStack(
  ctx: CanvasRenderingContext2D,
  width: number,
  y: number,
  name: string,
  stack: string,
  teamName: string | undefined,
  theme: ThemeConfig
) {
  ctx.save();
  const boxW = width - 240;
  const boxX = (width - boxW) / 2;

  const hasTeam = Boolean(teamName && teamName.trim());
  let currentY = y;

  if (hasTeam && teamName) {
    const teamText = `🚩 SQUAD: ${teamName.trim().toUpperCase()} 🚩`;
    ctx.font = '900 24px Inter, sans-serif';
    const tagW = Math.min(boxW, ctx.measureText(teamText).width + 60);
    const tagX = (width - tagW) / 2;

    ctx.fillStyle = theme.primary;
    roundRect(ctx, tagX, currentY, tagW, 46, 23);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(teamText, width / 2, currentY + 31);
    currentY += 60;
  }

  const displayName = (name || 'GOA BUILDER').trim().toUpperCase();

  ctx.fillStyle = theme.panel;
  ctx.strokeStyle = theme.outline;
  ctx.lineWidth = 4;
  roundRect(ctx, boxX, currentY, boxW, 72, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.text;
  ctx.font = `900 42px ${theme.titleFont}`;
  ctx.textAlign = 'center';
  ctx.fillText(`✦ ${displayName} ✦`, width / 2, currentY + 49);

  const displayStack = (stack || 'FULL STACK DEVELOPER').trim().toUpperCase();
  ctx.font = '900 24px Inter, sans-serif';
  const pillW = Math.min(boxW - 40, ctx.measureText(displayStack).width + 70);
  const pillX = (width - pillW) / 2;
  const pillY = currentY + 88;

  ctx.fillStyle = theme.secondary;
  roundRect(ctx, pillX, pillY, pillW, 46, 23);
  ctx.fill();

  ctx.fillStyle = '#07130e';
  ctx.font = '900 24px Inter, sans-serif';
  ctx.fillText(`⚡ ${displayStack} ⚡`, width / 2, pillY + 31);

  ctx.restore();
}

async function drawStatStrip3Column(
  ctx: CanvasRenderingContext2D,
  width: number,
  y: number,
  theme: ThemeConfig,
  title: string,
  shipping: string,
  seed: string,
  name: string,
  stack?: string,
  teamName?: string
) {
  ctx.save();
  const colW = 280;
  const colGap = 20;
  const totalW = colW * 3 + colGap * 2;
  const startX = (width - totalW) / 2;

  const hashNum = Math.abs(hashString(seed));
  const builderId = `#HH-GOA-${((hashNum % 8999) + 1000)}`;

  const baseUrl = typeof window !== 'undefined'
    ? window.location.origin
    : (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000');
  const cleanId = builderId.replace('#', '');
  const qrPayload = `${baseUrl}/card/${cleanId}?name=${encodeURIComponent(name || 'BUILDER')}`;

  // 1st Card: Full Scannable Dynamic QR Code Card (Replaces BUILDER CLASS)
  ctx.save();
  ctx.fillStyle = theme.panelSoft;
  ctx.strokeStyle = 'rgba(247, 207, 59, 0.4)';
  ctx.lineWidth = 2.5;
  roundRect(ctx, startX, y, colW, 200, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.primary;
  ctx.font = '900 15px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ BUILDER QR ID ✦', startX + colW / 2, y + 26);

  const qrSize = 130;
  const qrX = startX + (colW - qrSize) / 2;
  const qrY = y + 36;
  await drawRealQrCode(ctx, qrX, qrY, qrSize, qrPayload, theme);

  ctx.fillStyle = theme.secondary;
  ctx.font = '900 12px Inter, sans-serif';
  ctx.fillText('SCAN WITH CAMERA', startX + colW / 2, y + 185);
  ctx.restore();

  // 2nd Card: Currently Shipping
  drawStatBox(ctx, startX + colW + colGap, y, colW, 200, theme, '✦ CURRENTLY SHIPPING ✦', shipping || 'BUILDING THE FUTURE', () => {
    drawOceanWaves(ctx, startX + colW + colGap + colW / 2, y + 135, theme);
  });

  // 3rd Card: Builder ID Barcode
  drawStatBox(ctx, startX + (colW + colGap) * 2, y, colW, 200, theme, '✦ BUILDER ID ✦', builderId, () => {
    drawVectorBarcode(ctx, startX + (colW + colGap) * 2 + 25, y + 100, 230, 65, theme);
  });

  ctx.restore();
}

async function drawRealQrCode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  textToEncode: string,
  theme: ThemeConfig
) {
  try {
    const dataUrl = await QRCode.toDataURL(textToEncode, {
      margin: 2,
      width: size,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    });
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = dataUrl;
    });

    ctx.save();
    // Draw white background card for QR code
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, x, y, size, size, 12);
    ctx.fill();

    // Draw QR code image cleanly inside without clipping finder patterns
    ctx.drawImage(img, x + 4, y + 4, size - 8, size - 8);
    ctx.restore();
  } catch (err) {
    console.warn('QR Code generation fallback:', err);
  }
}

function drawStatBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  theme: ThemeConfig,
  label: string,
  val: string,
  drawCustomGraphic: () => void
) {
  ctx.save();
  ctx.fillStyle = theme.panelSoft;
  ctx.strokeStyle = 'rgba(247, 207, 59, 0.4)';
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.primary;
  ctx.font = '900 15px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 32);

  ctx.fillStyle = theme.secondary;
  ctx.font = `900 22px ${theme.titleFont}`;
  wrapTextCentered(ctx, val.toUpperCase(), x + w / 2, y + 58, w - 20, 24);

  drawCustomGraphic();
  ctx.restore();
}

function drawVectorQrCode(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, theme: ThemeConfig) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, size, size);

  ctx.fillStyle = '#000000';
  const grid = 7;
  const cellSize = size / grid;

  for (let r = 0; r < grid; r += 1) {
    for (let c = 0; c < grid; c += 1) {
      if ((r + c * 3) % 2 === 0 || (r === 0 && c === 0) || (r === 6 && c === 0) || (r === 0 && c === 6)) {
        ctx.fillRect(x + c * cellSize, y + r * cellSize, cellSize, cellSize);
      }
    }
  }

  ctx.fillStyle = theme.primary;
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, cellSize * 1.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawVectorBarcode(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, theme: ThemeConfig) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = '#000000';
  let currX = x + 10;
  while (currX < x + w - 10) {
    const barW = (currX % 3 === 0 ? 4 : 2);
    ctx.fillRect(currX, y + 6, barW, h - 12);
    currX += barW + (currX % 2 === 0 ? 3 : 2);
  }
  ctx.restore();
}

function drawOceanWaves(ctx: CanvasRenderingContext2D, cx: number, cy: number, theme: ThemeConfig) {
  ctx.save();
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 3.5;

  for (let row = -1; row <= 1; row += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - 70, cy + row * 16);
    ctx.quadraticCurveTo(cx - 35, cy + row * 16 - 12, cx, cy + row * 16);
    ctx.quadraticCurveTo(cx + 35, cy + row * 16 + 12, cx + 70, cy + row * 16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFooterBanner(ctx: CanvasRenderingContext2D, width: number, y: number, theme: ThemeConfig) {
  ctx.save();
  const bannerW = width - 160;
  const bannerX = (width - bannerW) / 2;

  ctx.fillStyle = theme.primary;
  roundRect(ctx, bannerX, y, bannerW, 56, 18);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ #FRAMEINGOA ✦', width / 2, y + 38);

  ctx.fillStyle = theme.secondary;
  ctx.font = '900 20px Inter, sans-serif';
  ctx.fillText('hh-goa-task1.vercel.app • Oct 28–31, 2026 • Goa, India', width / 2, y + 78);
  ctx.restore();
}

function renderPfpLayout(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: ThemeConfig,
  photo?: PhotoAsset,
  name?: string,
  title?: string,
  enableDuotone = true,
  isFastPreview = false,
  seed = 'hhgoa'
) {
  ctx.save();
  const cx = width / 2;
  const cy = height / 2;
  const radius = 420;

  ctx.lineWidth = 18;
  ctx.strokeStyle = theme.primary;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.strokeStyle = theme.secondary;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 16, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = theme.secondary;
  ctx.font = '900 26px Inter, monospace, sans-serif';
  drawCurvedText(ctx, 'HACKER HOUSE GOA 2026 • BUILD IN GOA • SHIP FROM PARADISE • ', cx, cy, radius - 36, -Math.PI / 2);

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 60, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = theme.panel;
  ctx.fillRect(cx - (radius - 60), cy - (radius - 60), (radius - 60) * 2, (radius - 60) * 2);
  drawGenerativeBackground(ctx, width, height, theme, seed);

  if (photo) {
    const processed = getProcessedPhotoCanvas({
      image: photo.image,
      crop: photo.crop,
      width: (radius - 60) * 2,
      height: (radius - 60) * 2,
      palette: theme.duotone,
      enableDuotone,
      isFastPreview
    });
    ctx.drawImage(processed, cx - (radius - 60), cy - (radius - 60), (radius - 60) * 2, (radius - 60) * 2);
  } else {
    drawProceduralSampleAvatar(ctx, cx - (radius - 60), cy - (radius - 60), (radius - 60) * 2, (radius - 60) * 2, theme);
  }

  ctx.restore();
}

function drawCurvedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  radius: number,
  startAngle: number
) {
  ctx.save();
  const numChars = text.length;
  const anglePerChar = (Math.PI * 2) / numChars;

  for (let i = 0; i < numChars; i += 1) {
    const char = text[i];
    const angle = startAngle + i * anglePerChar;

    ctx.save();
    ctx.translate(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(char, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

function drawHexagonPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const angle = (i * Math.PI) / 3 - Math.PI / 6;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function wrapTextCentered(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, currentY);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function hashString(input: string) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
