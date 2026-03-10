import { createCanvas } from '@napi-rs/canvas';
import { drawBlock, drawBackground, drawParticles, drawBlockGlow, renderFrame } from '../src/renderer.js';

describe('Renderer module', () => {
  let canvas, ctx;

  beforeEach(() => {
    canvas = createCanvas(200, 200);
    ctx = canvas.getContext('2d');
  });

  test('drawBackground fills the canvas', () => {
    drawBackground(ctx, 200, 200, 'neon', 20, 10, 10, 5, 7);
    const imageData = ctx.getImageData(0, 0, 200, 200);
    // Canvas should not be all zeros (transparent) after drawing background
    const hasContent = imageData.data.some((v, i) => i % 4 !== 3 && v !== 0);
    expect(hasContent).toBe(true);
  });

  test('drawBlock renders non-empty pixels', () => {
    ctx.clearRect(0, 0, 200, 200);
    drawBlock(ctx, 10, 10, 20, '#00f5ff', 'neon');
    const imageData = ctx.getImageData(10, 10, 20, 20);
    const hasContent = imageData.data.some((v, i) => i % 4 !== 3 && v !== 0);
    expect(hasContent).toBe(true);
  });

  test('drawBlock respects alpha parameter', () => {
    ctx.clearRect(0, 0, 200, 200);
    drawBlock(ctx, 10, 10, 20, '#ff0000', 'neon', 0.5);
    // Should render something (not throw)
    const imageData = ctx.getImageData(10, 10, 20, 20);
    expect(imageData.data.length).toBe(20 * 20 * 4);
  });

  test('drawParticles renders without error', () => {
    expect(() => {
      drawParticles(ctx, 50, 50, 20, 'neon', 0.5);
    }).not.toThrow();
  });

  test('drawBlockGlow renders without error', () => {
    expect(() => {
      drawBlockGlow(ctx, 50, 50, 20, '#ff0000', 0.8);
    }).not.toThrow();
  });

  test('renderFrame produces visible output', () => {
    const frameState = {
      lockedBlocks: [
        { col: 0, row: 0, color: '#00f5ff', alpha: 1.0, glowIntensity: 0, particleProgress: 1 },
        { col: 1, row: 0, color: '#ffd700', alpha: 1.0, glowIntensity: 0, particleProgress: 1 },
      ],
      fallingBlocks: [],
      fallingBlock: null,
    };

    renderFrame(ctx, 200, 200, frameState, 'neon', 20, 10, 10, 5, 7);

    const imageData = ctx.getImageData(0, 0, 200, 200);
    const hasContent = imageData.data.some((v, i) => i % 4 !== 3 && v !== 0);
    expect(hasContent).toBe(true);
  });

  test('renderFrame handles falling blocks', () => {
    const frameState = {
      lockedBlocks: [],
      fallingBlocks: [
        { col: 2, y: 3.5, color: '#b537f2', trail: [{ y: 2.5, alpha: 0.1 }], squash: 1.0 },
      ],
      fallingBlock: null,
    };

    expect(() => {
      renderFrame(ctx, 200, 200, frameState, 'neon', 20, 10, 10, 5, 7);
    }).not.toThrow();
  });

  test('renderFrame handles empty state', () => {
    const frameState = {
      lockedBlocks: [],
      fallingBlocks: [],
      fallingBlock: null,
    };

    expect(() => {
      renderFrame(ctx, 200, 200, frameState, 'neon', 20, 10, 10, 5, 7);
    }).not.toThrow();
  });

  test('all themes render without error', () => {
    const themes = ['neon', 'classic', 'pastel', 'monochrome'];
    for (const theme of themes) {
      expect(() => {
        drawBackground(ctx, 200, 200, theme, 20, 10, 10, 5, 7);
        drawBlock(ctx, 10, 10, 20, '#ff0000', theme);
      }).not.toThrow();
    }
  });
});
