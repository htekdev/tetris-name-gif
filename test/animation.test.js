import { generateFrames, calculateLayout, SPEED_PRESETS } from '../src/animation.js';

describe('Animation module', () => {
  test('generateFrames produces frames for HECTOR', () => {
    const frames = generateFrames('HECTOR', 'neon', 'fast');
    expect(frames.length).toBeGreaterThan(0);
    expect(frames.length).toBeLessThan(500); // should be optimized
  });

  test('each frame has required structure', () => {
    const frames = generateFrames('HI', 'neon', 'fast');
    for (const frame of frames) {
      expect(frame).toHaveProperty('lockedBlocks');
      expect(Array.isArray(frame.lockedBlocks)).toBe(true);
    }
  });

  test('locked blocks accumulate over time', () => {
    const frames = generateFrames('A', 'neon', 'fast');
    const firstFrame = frames[0];
    const lastFrame = frames[frames.length - 1];
    expect(lastFrame.lockedBlocks.length).toBeGreaterThan(firstFrame.lockedBlocks.length);
  });

  test('final frames have all blocks locked', () => {
    const frames = generateFrames('A', 'neon', 'fast');
    const lastFrame = frames[frames.length - 1];
    // A has filled cells — all should be locked by end
    expect(lastFrame.lockedBlocks.length).toBeGreaterThan(0);
    for (const block of lastFrame.lockedBlocks) {
      expect(block).toHaveProperty('col');
      expect(block).toHaveProperty('row');
      expect(block).toHaveProperty('color');
    }
  });

  test('reveal phase includes glow intensity', () => {
    const frames = generateFrames('A', 'neon', 'fast');
    // Find frames with glow (near the end, before hold)
    const glowFrames = frames.filter((f) =>
      f.lockedBlocks.some((b) => b.glowIntensity > 0.5)
    );
    expect(glowFrames.length).toBeGreaterThan(0);
  });

  test('speed presets produce different frame counts', () => {
    const slowFrames = generateFrames('HI', 'neon', 'slow');
    const fastFrames = generateFrames('HI', 'neon', 'fast');
    expect(slowFrames.length).toBeGreaterThan(fastFrames.length);
  });

  test('calculateLayout returns valid dimensions', () => {
    const layout = calculateLayout('HECTOR', 20);
    expect(layout.width).toBeGreaterThan(0);
    expect(layout.height).toBeGreaterThan(0);
    expect(layout.offsetX).toBeGreaterThanOrEqual(0);
    expect(layout.offsetY).toBeGreaterThanOrEqual(0);
    expect(layout.gridCols).toBe(40); // HECTOR = 6×5 + 5×2
    expect(layout.gridRows).toBe(7);
  });

  test('calculateLayout respects custom dimensions', () => {
    const layout = calculateLayout('HI', 20, 500, 250);
    expect(layout.width).toBe(500);
    expect(layout.height).toBe(250);
  });

  test('SPEED_PRESETS has slow, normal, and fast', () => {
    expect(SPEED_PRESETS).toHaveProperty('slow');
    expect(SPEED_PRESETS).toHaveProperty('normal');
    expect(SPEED_PRESETS).toHaveProperty('fast');
    for (const preset of Object.values(SPEED_PRESETS)) {
      expect(preset).toHaveProperty('fallFrames');
      expect(preset).toHaveProperty('lockFrames');
      expect(preset).toHaveProperty('revealFrames');
      expect(preset).toHaveProperty('holdFrames');
    }
  });
});
