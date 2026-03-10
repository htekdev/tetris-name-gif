import { existsSync, unlinkSync, readFileSync } from 'fs';
import { join } from 'path';
import { generateGif } from '../src/gif-writer.js';

describe('GIF Writer module', () => {
  const testOutput = join(process.cwd(), 'test', 'test-output.gif');

  afterEach(() => {
    if (existsSync(testOutput)) {
      unlinkSync(testOutput);
    }
  });

  test('generateGif creates a valid GIF file', () => {
    const result = generateGif({
      name: 'HI',
      output: testOutput,
      theme: 'neon',
      speed: 'fast',
      blockSize: 10,
    });

    expect(existsSync(testOutput)).toBe(true);
    expect(result.path).toBe(testOutput);
    expect(result.width).toBeGreaterThan(0);
    expect(result.height).toBeGreaterThan(0);
    expect(result.frames).toBeGreaterThan(0);
  });

  test('generated file has valid GIF header (GIF89a)', () => {
    generateGif({
      name: 'A',
      output: testOutput,
      theme: 'neon',
      speed: 'fast',
      blockSize: 8,
    });

    const buffer = readFileSync(testOutput);
    // GIF89a magic bytes
    expect(buffer[0]).toBe(0x47); // G
    expect(buffer[1]).toBe(0x49); // I
    expect(buffer[2]).toBe(0x46); // F
    expect(buffer[3]).toBe(0x38); // 8
    expect(buffer[4]).toBe(0x39); // 9
    expect(buffer[5]).toBe(0x61); // a
  });

  test('generated file has non-trivial size', () => {
    generateGif({
      name: 'HI',
      output: testOutput,
      theme: 'classic',
      speed: 'fast',
      blockSize: 10,
    });

    const buffer = readFileSync(testOutput);
    expect(buffer.length).toBeGreaterThan(1000); // Should be at least 1KB
  });

  test('different themes produce valid GIFs', () => {
    const themes = ['neon', 'classic', 'pastel', 'monochrome'];
    for (const theme of themes) {
      const output = join(process.cwd(), 'test', `test-${theme}.gif`);
      try {
        const result = generateGif({
          name: 'A',
          output,
          theme,
          speed: 'fast',
          blockSize: 8,
        });
        expect(existsSync(output)).toBe(true);
        expect(result.frames).toBeGreaterThan(0);
      } finally {
        if (existsSync(output)) unlinkSync(output);
      }
    }
  });

  test('custom dimensions are respected', () => {
    const result = generateGif({
      name: 'A',
      output: testOutput,
      theme: 'neon',
      speed: 'fast',
      blockSize: 10,
      width: 300,
      height: 150,
    });

    expect(result.width).toBe(300);
    expect(result.height).toBe(150);
  });
});
