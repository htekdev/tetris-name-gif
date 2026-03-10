/**
 * Canvas rendering engine for the Tetris Name GIF generator.
 * Draws blocks with 3D bevel effects, glow, particles, scanlines, and grid.
 */

import { getTheme, lightenColor, darkenColor, hexToRgb } from './colors.js';

/**
 * Draw the grid background with subtle lines and scanline overlay.
 */
export function drawBackground(ctx, width, height, theme, blockSize, offsetX, offsetY, gridCols, gridRows) {
  const t = getTheme(theme);

  // Solid background
  ctx.fillStyle = t.background;
  ctx.fillRect(0, 0, width, height);

  // Grid lines (subtle)
  ctx.strokeStyle = t.gridLine;
  ctx.lineWidth = 0.5;

  // Vertical lines
  for (let c = 0; c <= gridCols; c++) {
    const x = offsetX + c * blockSize;
    ctx.beginPath();
    ctx.moveTo(x, offsetY);
    ctx.lineTo(x, offsetY + gridRows * blockSize);
    ctx.stroke();
  }

  // Horizontal lines
  for (let r = 0; r <= gridRows; r++) {
    const y = offsetY + r * blockSize;
    ctx.beginPath();
    ctx.moveTo(offsetX, y);
    ctx.lineTo(offsetX + gridCols * blockSize, y);
    ctx.stroke();
  }

  // Scanline overlay for CRT effect
  if (t.scanlineAlpha > 0) {
    ctx.fillStyle = `rgba(0, 0, 0, ${t.scanlineAlpha})`;
    for (let y = 0; y < height; y += 2) {
      ctx.fillRect(0, y, width, 1);
    }
  }
}

/**
 * Draw a single Tetris block with 3D bevel, inner glow, and specular highlight.
 */
export function drawBlock(ctx, x, y, size, color, theme, alpha = 1.0) {
  const t = getTheme(theme);
  const inset = 1;
  const bx = x + inset;
  const by = y + inset;
  const bs = size - inset * 2;
  const cornerRadius = Math.max(2, size * 0.1);

  ctx.globalAlpha = alpha;

  // Main block body with rounded corners
  ctx.fillStyle = color;
  drawRoundedRect(ctx, bx, by, bs, bs, cornerRadius);
  ctx.fill();

  // 3D bevel — top and left edges (lighter)
  const lightColor = lightenColor(color, t.bevelLight);
  ctx.fillStyle = lightColor;
  // Top edge
  ctx.beginPath();
  ctx.moveTo(bx + cornerRadius, by);
  ctx.lineTo(bx + bs - cornerRadius, by);
  ctx.lineTo(bx + bs - cornerRadius - 3, by + 3);
  ctx.lineTo(bx + cornerRadius + 3, by + 3);
  ctx.closePath();
  ctx.fill();
  // Left edge
  ctx.beginPath();
  ctx.moveTo(bx, by + cornerRadius);
  ctx.lineTo(bx, by + bs - cornerRadius);
  ctx.lineTo(bx + 3, by + bs - cornerRadius - 3);
  ctx.lineTo(bx + 3, by + cornerRadius + 3);
  ctx.closePath();
  ctx.fill();

  // 3D bevel — bottom and right edges (darker)
  const darkColor = darkenColor(color, t.bevelDark);
  ctx.fillStyle = darkColor;
  // Bottom edge
  ctx.beginPath();
  ctx.moveTo(bx + cornerRadius, by + bs);
  ctx.lineTo(bx + bs - cornerRadius, by + bs);
  ctx.lineTo(bx + bs - cornerRadius - 3, by + bs - 3);
  ctx.lineTo(bx + cornerRadius + 3, by + bs - 3);
  ctx.closePath();
  ctx.fill();
  // Right edge
  ctx.beginPath();
  ctx.moveTo(bx + bs, by + cornerRadius);
  ctx.lineTo(bx + bs, by + bs - cornerRadius);
  ctx.lineTo(bx + bs - 3, by + bs - cornerRadius - 3);
  ctx.lineTo(bx + bs - 3, by + cornerRadius + 3);
  ctx.closePath();
  ctx.fill();

  // Inner glow — radial gradient from center
  const centerX = bx + bs / 2;
  const centerY = by + bs / 2;
  const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, bs * 0.5);
  const { r, g, b } = hexToRgb(color);
  gradient.addColorStop(0, `rgba(${Math.min(255, r + 60)}, ${Math.min(255, g + 60)}, ${Math.min(255, b + 60)}, 0.3)`);
  gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = gradient;
  drawRoundedRect(ctx, bx + 2, by + 2, bs - 4, bs - 4, Math.max(1, cornerRadius - 1));
  ctx.fill();

  // Specular highlight — small bright dot near top-left
  if (t.specularAlpha > 0) {
    const specGradient = ctx.createRadialGradient(
      bx + bs * 0.25, by + bs * 0.25, 0,
      bx + bs * 0.25, by + bs * 0.25, bs * 0.2
    );
    specGradient.addColorStop(0, `rgba(255, 255, 255, ${t.specularAlpha * alpha})`);
    specGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);
    ctx.fillStyle = specGradient;
    ctx.fillRect(bx, by, bs, bs);
  }

  ctx.globalAlpha = 1.0;
}

/**
 * Draw a ghost/trail block (semi-transparent).
 */
export function drawGhostBlock(ctx, x, y, size, color, theme, alpha = 0.15) {
  const inset = 1;
  const bs = size - inset * 2;
  const cornerRadius = Math.max(2, size * 0.1);

  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  drawRoundedRect(ctx, x + inset, y + inset, bs, bs, cornerRadius);
  ctx.fill();
  ctx.globalAlpha = 1.0;
}

/**
 * Draw particle sparkles at a position (used for lock effect).
 */
export function drawParticles(ctx, x, y, size, theme, progress) {
  const t = getTheme(theme);
  const particleCount = 6;
  const maxRadius = size * 1.5;

  for (let i = 0; i < particleCount; i++) {
    const angle = (Math.PI * 2 * i) / particleCount + progress * 0.5;
    const dist = maxRadius * progress;
    const px = x + size / 2 + Math.cos(angle) * dist;
    const py = y + size / 2 + Math.sin(angle) * dist;
    const pSize = Math.max(1, 3 * (1 - progress));
    const alpha = 1 - progress;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = t.particleColor;
    ctx.beginPath();
    ctx.arc(px, py, pSize, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;
}

/**
 * Draw a glow effect around a block (for the reveal phase).
 */
export function drawBlockGlow(ctx, x, y, size, color, intensity) {
  const { r, g, b } = hexToRgb(color);
  const glowSize = size * 0.4 * intensity;

  ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${0.8 * intensity})`;
  ctx.shadowBlur = glowSize;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.1 * intensity})`;
  ctx.fillRect(x - 2, y - 2, size + 4, size + 4);

  // Reset shadow
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
}

/**
 * Draw a rounded rectangle path.
 */
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.arcTo(x + width, y, x + width, y + radius, radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
  ctx.lineTo(x + radius, y + height);
  ctx.arcTo(x, y + height, x, y + height - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

/**
 * Render a complete frame given the current animation state.
 */
export function renderFrame(ctx, width, height, frameState, theme, blockSize, offsetX, offsetY, gridCols, gridRows) {
  // Draw background and grid
  drawBackground(ctx, width, height, theme, blockSize, offsetX, offsetY, gridCols, gridRows);

  // Draw locked blocks (already placed)
  for (const block of frameState.lockedBlocks) {
    const x = offsetX + block.col * blockSize;
    const y = offsetY + block.row * blockSize;

    // Glow effect during reveal
    if (block.glowIntensity && block.glowIntensity > 0) {
      drawBlockGlow(ctx, x, y, blockSize, block.color, block.glowIntensity);
    }

    drawBlock(ctx, x, y, blockSize, block.color, theme, block.alpha || 1.0);

    // Particle effects on fresh locks
    if (block.particleProgress !== undefined && block.particleProgress < 1) {
      drawParticles(ctx, x, y, blockSize, theme, block.particleProgress);
    }
  }

  // Draw falling blocks (currently in motion — may be multiple for column drops)
  const allFalling = frameState.fallingBlocks || [];
  if (frameState.fallingBlock) allFalling.push(frameState.fallingBlock);

  for (const fb of allFalling) {
    const x = offsetX + fb.col * blockSize;
    const y = offsetY + fb.y * blockSize;

    // Ghost trail
    if (fb.trail) {
      for (const trail of fb.trail) {
        const ty = offsetY + trail.y * blockSize;
        drawGhostBlock(ctx, x, ty, blockSize, fb.color, theme, trail.alpha);
      }
    }

    // The falling block itself
    const scaleY = fb.squash || 1.0;
    if (scaleY !== 1.0) {
      ctx.save();
      ctx.translate(x + blockSize / 2, y + blockSize);
      ctx.scale(1, scaleY);
      ctx.translate(-(x + blockSize / 2), -(y + blockSize));
      drawBlock(ctx, x, y, blockSize, fb.color, theme);
      ctx.restore();
    } else {
      drawBlock(ctx, x, y, blockSize, fb.color, theme);
    }
  }
}
