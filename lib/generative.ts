import type { ThemeConfig } from './themes';

function seedRandom(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return function rand() {
    hash = (hash * 9301 + 49297) % 233280;
    return hash / 233280;
  };
}

export function drawGenerativeBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: ThemeConfig,
  seed: string
) {
  const rand = seedRandom(seed || 'hhgoa2026');
  ctx.save();

  const count = 16;
  for (let i = 0; i < count; i += 1) {
    const rx = rand();
    const ry = rand();
    const rScale = 0.7 + rand() * 0.9;
    const rAngle = (rand() - 0.5) * Math.PI * 0.8;
    const rAlpha = 0.18 + rand() * 0.16; // Clear visibility

    const x = rx * width;
    const y = ry * height;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rAngle);
    ctx.scale(rScale, rScale);
    ctx.globalAlpha = rAlpha;
    ctx.strokeStyle = i % 2 === 0 ? theme.secondary : theme.accent;
    ctx.fillStyle = i % 3 === 0 ? theme.primary : theme.secondary;
    ctx.lineWidth = 3.5;

    if (theme.pattern === 'palm') {
      drawPalmOrBeachMotif(ctx, i % 5);
    } else if (theme.pattern === 'speed') {
      drawAnimeMotif(ctx, i % 5);
    } else if (theme.pattern === 'pow') {
      drawSuperheroMotif(ctx, i % 5);
    } else {
      drawCyberMotif(ctx, i % 5);
    }

    ctx.restore();
  }

  ctx.restore();
}

function drawPalmOrBeachMotif(ctx: CanvasRenderingContext2D, type: number) {
  ctx.beginPath();
  if (type === 0) {
    // Palm Leaf
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(45, -65, 90, -25);
    ctx.quadraticCurveTo(35, -15, 0, 0);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-45, -65, -90, -25);
    ctx.quadraticCurveTo(-35, -15, 0, 0);
    ctx.stroke();
  } else if (type === 1) {
    // Coconut
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 2) {
    // Surfboard
    ctx.ellipse(0, 0, 14, 52, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 3) {
    // Laptop / Code Icon
    ctx.rect(-24, -18, 48, 30);
    ctx.rect(-30, 12, 60, 8);
    ctx.stroke();
  } else {
    // Sunburst / Wave
    ctx.arc(0, 0, 22, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
}

function drawAnimeMotif(ctx: CanvasRenderingContext2D, type: number) {
  ctx.beginPath();
  if (type === 0) {
    // Sakura petal
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-24, -34, -34, -12, 0, -50);
    ctx.bezierCurveTo(34, -12, 24, -34, 0, 0);
    ctx.fill();
  } else if (type === 1) {
    // Starburst Spark
    for (let k = 0; k < 4; k += 1) {
      ctx.moveTo(0, -35);
      ctx.lineTo(0, 35);
      ctx.rotate(Math.PI / 4);
    }
    ctx.stroke();
  } else if (type === 2) {
    // Speed Arrow
    ctx.moveTo(-35, -18);
    ctx.lineTo(18, 0);
    ctx.lineTo(-35, 18);
    ctx.stroke();
  } else if (type === 3) {
    // Action Ring
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Halftone Cluster
    ctx.arc(-12, -12, 8, 0, Math.PI * 2);
    ctx.arc(12, 12, 10, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSuperheroMotif(ctx: CanvasRenderingContext2D, type: number) {
  ctx.beginPath();
  if (type === 0) {
    // Comic Star
    for (let i = 0; i < 5; i += 1) {
      ctx.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * 36, -Math.sin((18 + i * 72) * Math.PI / 180) * 36);
      ctx.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * 16, -Math.sin((54 + i * 72) * Math.PI / 180) * 16);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (type === 1) {
    // Lightning Bolt
    ctx.moveTo(0, -45);
    ctx.lineTo(-18, 0);
    ctx.lineTo(6, 0);
    ctx.lineTo(-12, 45);
    ctx.lineTo(24, -12);
    ctx.lineTo(0, -12);
    ctx.closePath();
    ctx.fill();
  } else if (type === 2) {
    // Action Burst
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 3) {
    // POW Shield
    ctx.moveTo(0, -32);
    ctx.lineTo(28, 0);
    ctx.lineTo(0, 32);
    ctx.lineTo(-28, 0);
    ctx.closePath();
    ctx.stroke();
  } else {
    // Comic Dots
    ctx.rect(-15, -15, 30, 30);
    ctx.stroke();
  }
}

function drawCyberMotif(ctx: CanvasRenderingContext2D, type: number) {
  ctx.beginPath();
  if (type === 0) {
    // Hexagon
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3;
      const x = Math.cos(a) * 32;
      const y = Math.sin(a) * 32;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  } else if (type === 1) {
    // Crosshair Glitch
    ctx.moveTo(-35, 0);
    ctx.lineTo(35, 0);
    ctx.moveTo(0, -35);
    ctx.lineTo(0, 35);
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 2) {
    // Circuit Node
    ctx.moveTo(-35, -35);
    ctx.lineTo(0, -35);
    ctx.lineTo(35, 0);
    ctx.arc(35, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 3) {
    // Neon Ring
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Cyber Diamond Dot
    ctx.rect(-18, -18, 36, 36);
    ctx.stroke();
  }
}
