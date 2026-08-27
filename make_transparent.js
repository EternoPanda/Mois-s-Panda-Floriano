import sharp from 'sharp';
import fs from 'fs';

async function processImage() {
  const inputPath = 'src/assets/images/teu_futuro_logo_1787819150336.jpg';
  const outputPathPublic = 'public/logo.png';
  const outputPathSrc = 'src/assets/images/logo.png';

  const image = sharp(inputPath);
  const metadata = await image.metadata();
  const width = metadata.width;
  const height = metadata.height;

  const rawBuffer = await image.ensureAlpha().raw().toBuffer();

  // Create 2D array of visited / background status
  const isBackground = new Uint8Array(width * height);
  const isWhite = (x, y) => {
    const idx = (y * width + x) * 4;
    const r = rawBuffer[idx];
    const g = rawBuffer[idx + 1];
    const b = rawBuffer[idx + 2];
    // White background condition: brightness > 235 and low saturation
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    return minC > 220 && (maxC - minC) < 25;
  };

  // BFS Queue starting from all 4 borders
  const queue = [];

  for (let x = 0; x < width; x++) {
    if (isWhite(x, 0)) {
      isBackground[0 * width + x] = 1;
      queue.push([x, 0]);
    }
    if (isWhite(x, height - 1)) {
      isBackground[(height - 1) * width + x] = 1;
      queue.push([x, height - 1]);
    }
  }

  for (let y = 0; y < height; y++) {
    if (isWhite(0, y) && !isBackground[y * width + 0]) {
      isBackground[y * width + 0] = 1;
      queue.push([0, y]);
    }
    if (isWhite(width - 1, y) && !isBackground[y * width + (width - 1)]) {
      isBackground[y * width + (width - 1)] = 1;
      queue.push([width - 1, y]);
    }
  }

  let head = 0;
  const dirs = [[1,0], [-1,0], [0,1], [0,-1], [1,1], [-1,-1], [1,-1], [-1,1]];

  while (head < queue.length) {
    const [cx, cy] = queue[head++];
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const nIdx = ny * width + nx;
        if (!isBackground[nIdx] && isWhite(nx, ny)) {
          isBackground[nIdx] = 1;
          queue.push([nx, ny]);
        }
      }
    }
  }

  // Also include enclosed gaps between letters (e.g. inside letters P, A, D, O, R, A, O, A, R) if they are white
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = rawBuffer[idx];
      const g = rawBuffer[idx + 1];
      const b = rawBuffer[idx + 2];
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);
      // If it's pure white (> 245) and not inside the book cap (y > height * 0.15)
      if (minC > 240 && (maxC - minC) < 18) {
        isBackground[y * width + x] = 1;
      }
    }
  }

  // Apply alpha and edge softening
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pIdx = y * width + x;
      const bIdx = pIdx * 4;
      const r = rawBuffer[bIdx];
      const g = rawBuffer[bIdx + 1];
      const b = rawBuffer[bIdx + 2];

      if (isBackground[pIdx]) {
        // Completely transparent
        rawBuffer[bIdx + 3] = 0;
      } else {
        // Check if near white background for edge anti-aliasing
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        if (minC > 200 && (maxC - minC) < 30) {
          // Semi-transparent edge
          const factor = (255 - minC) / 55;
          rawBuffer[bIdx + 3] = Math.min(255, Math.max(0, Math.round(factor * 255)));
        } else {
          rawBuffer[bIdx + 3] = 255;
        }
      }
    }
  }

  // Trim transparent borders
  const processedSharp = sharp(rawBuffer, {
    raw: {
      width,
      height,
      channels: 4
    }
  }).trim();

  await processedSharp.png().toFile(outputPathPublic);
  await sharp(outputPathPublic).toFile(outputPathSrc);

  console.log('Transparent logo saved successfully to public/logo.png and src/assets/images/logo.png');
}

processImage().catch(console.error);
