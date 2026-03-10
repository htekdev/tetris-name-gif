/**
 * Color themes for the Tetris Name GIF generator.
 * Each theme defines 7 Tetris block colors (matching the 7 tetrominoes),
 * plus background, grid, glow, and text colors.
 */

const THEMES = {
  neon: {
    name: 'Neon',
    blocks: [
      '#00f5ff', // I - Cyan
      '#ffd700', // O - Gold
      '#b537f2', // T - Purple
      '#05ffa1', // S - Green
      '#ff1744', // Z - Red
      '#2979ff', // J - Blue
      '#ff6d00', // L - Orange
    ],
    background: '#0a0a1a',
    gridLine: '#1a1a3e',
    gridLineBright: '#252555',
    glow: '#ffffff',
    glowAlpha: 0.6,
    scanlineAlpha: 0.03,
    particleColor: '#ffffff',
    textColor: '#ffffff',
    bevelLight: 0.35,
    bevelDark: 0.35,
    specularAlpha: 0.7,
  },
  classic: {
    name: 'Classic',
    blocks: [
      '#00bcd4', // I - Teal
      '#ffeb3b', // O - Yellow
      '#9c27b0', // T - Deep Purple
      '#4caf50', // S - Green
      '#f44336', // Z - Red
      '#2196f3', // J - Blue
      '#ff9800', // L - Orange
    ],
    background: '#1b1b1b',
    gridLine: '#2a2a2a',
    gridLineBright: '#333333',
    glow: '#ffffff',
    glowAlpha: 0.4,
    scanlineAlpha: 0.02,
    particleColor: '#ffffff',
    textColor: '#ffffff',
    bevelLight: 0.3,
    bevelDark: 0.3,
    specularAlpha: 0.5,
  },
  pastel: {
    name: 'Pastel',
    blocks: [
      '#80deea', // I - Light Cyan
      '#fff59d', // O - Light Yellow
      '#ce93d8', // T - Light Purple
      '#a5d6a7', // S - Light Green
      '#ef9a9a', // Z - Light Red
      '#90caf9', // J - Light Blue
      '#ffcc80', // L - Light Orange
    ],
    background: '#2d2d3f',
    gridLine: '#3d3d55',
    gridLineBright: '#4a4a66',
    glow: '#ffffff',
    glowAlpha: 0.3,
    scanlineAlpha: 0.015,
    particleColor: '#ffffff',
    textColor: '#ffffff',
    bevelLight: 0.25,
    bevelDark: 0.2,
    specularAlpha: 0.4,
  },
  monochrome: {
    name: 'Monochrome',
    blocks: [
      '#e0e0e0',
      '#bdbdbd',
      '#f5f5f5',
      '#cccccc',
      '#d5d5d5',
      '#aaaaaa',
      '#c0c0c0',
    ],
    background: '#0d0d0d',
    gridLine: '#1a1a1a',
    gridLineBright: '#222222',
    glow: '#ffffff',
    glowAlpha: 0.5,
    scanlineAlpha: 0.04,
    particleColor: '#ffffff',
    textColor: '#ffffff',
    bevelLight: 0.4,
    bevelDark: 0.35,
    specularAlpha: 0.6,
  },
};

/**
 * Parse a hex color string to {r, g, b} components.
 */
export function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

/**
 * Lighten a hex color by a factor (0–1).
 */
export function lightenColor(hex, factor) {
  const { r, g, b } = hexToRgb(hex);
  const lr = Math.min(255, Math.round(r + (255 - r) * factor));
  const lg = Math.min(255, Math.round(g + (255 - g) * factor));
  const lb = Math.min(255, Math.round(b + (255 - b) * factor));
  return `rgb(${lr}, ${lg}, ${lb})`;
}

/**
 * Darken a hex color by a factor (0–1).
 */
export function darkenColor(hex, factor) {
  const { r, g, b } = hexToRgb(hex);
  const dr = Math.round(r * (1 - factor));
  const dg = Math.round(g * (1 - factor));
  const db = Math.round(b * (1 - factor));
  return `rgb(${dr}, ${dg}, ${db})`;
}

/**
 * Get a block color for a given index from a theme, cycling through the palette.
 */
export function getBlockColor(theme, index) {
  const t = THEMES[theme] || THEMES.neon;
  return t.blocks[index % t.blocks.length];
}

/**
 * Get a theme object by name.
 */
export function getTheme(name) {
  return THEMES[name] || THEMES.neon;
}

export { THEMES };
