/**
 * Lightweight pure-TypeScript animated GIF89a encoder (6-6-6 RGB web-safe/uniform 216-color palette + LZW).
 * Runs 100% locally in memory with zero WASM/server dependencies.
 */

function buildPalette(): Uint8Array {
  const pal = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        pal[idx++] = Math.round((r * 255) / 5);
        pal[idx++] = Math.round((g * 255) / 5);
        pal[idx++] = Math.round((b * 255) / 5);
      }
    }
  }
  return pal;
}

function quantizeFrame(rgba: Uint8ClampedArray, width: number, height: number): Uint8Array {
  const out = new Uint8Array(width * height);
  for (let i = 0, p = 0; i < out.length; i++, p += 4) {
    const r = Math.min(5, Math.round((rgba[p] * 5) / 255));
    const g = Math.min(5, Math.round((rgba[p + 1] * 5) / 255));
    const b = Math.min(5, Math.round((rgba[p + 2] * 5) / 255));
    out[i] = r * 36 + g * 6 + b;
  }
  return out;
}

function lzwEncode(indices: Uint8Array, minCodeSize = 8): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const out: number[] = [];

  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  let dict = new Map<string, number>();

  const resetDict = () => {
    dict = new Map();
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };

  let curBits = 0;
  let curAcc = 0;
  const bytes: number[] = [];

  const writeCode = (code: number) => {
    curAcc |= code << curBits;
    curBits += codeSize;
    while (curBits >= 8) {
      bytes.push(curAcc & 0xff);
      curAcc >>= 8;
      curBits -= 8;
    }
  };

  writeCode(clearCode);
  let prefix = String(indices[0] ?? 0);

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = `${prefix},${k}`;
    if (dict.has(key)) {
      prefix = key;
    } else {
      const code = prefix.includes(",") ? dict.get(prefix)! : Number(prefix);
      writeCode(code);
      if (nextCode < 4096) {
        dict.set(key, nextCode++);
        if (nextCode > 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      } else {
        writeCode(clearCode);
        resetDict();
      }
      prefix = String(k);
    }
  }

  const lastCode = prefix.includes(",") ? dict.get(prefix)! : Number(prefix);
  writeCode(lastCode);
  writeCode(eoiCode);
  if (curBits > 0) bytes.push(curAcc & 0xff);

  // Split into GIF sub-blocks <= 255 bytes
  for (let i = 0; i < bytes.length; i += 255) {
    const chunk = bytes.slice(i, i + 255);
    out.push(chunk.length, ...chunk);
  }
  out.push(0); // block terminator
  return new Uint8Array(out);
}

export function encodeAnimatedGif(
  frames: { rgba: Uint8ClampedArray; delayMs: number }[],
  width: number,
  height: number
): Blob {
  const chunks: Uint8Array[] = [];
  const pushBytes = (arr: number[]) => chunks.push(new Uint8Array(arr));

  // Header "GIF89a"
  pushBytes([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
  // Logical Screen Descriptor
  pushBytes([
    width & 0xff,
    (width >> 8) & 0xff,
    height & 0xff,
    (height >> 8) & 0xff,
    0xf7, // Global color table flag + 8-bit color
    0x00,
    0x00,
  ]);
  // Global Color Table (256 * 3)
  chunks.push(buildPalette());

  // Netscape 2.0 Looping Extension
  pushBytes([0x21, 0xff, 0x0b, 0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30, 0x03, 0x01, 0x00, 0x00, 0x00]);

  for (const frame of frames) {
    const delayCs = Math.max(2, Math.round(frame.delayMs / 10));
    // Graphic Control Extension
    pushBytes([0x21, 0xf9, 0x04, 0x00, delayCs & 0xff, (delayCs >> 8) & 0xff, 0x00, 0x00]);
    // Image Descriptor
    pushBytes([0x2c, 0x00, 0x00, 0x00, 0x00, width & 0xff, (width >> 8) & 0xff, height & 0xff, (height >> 8) & 0xff, 0x00]);
    // LZW Minimum Code Size = 8
    pushBytes([0x08]);
    const indices = quantizeFrame(frame.rgba, width, height);
    chunks.push(lzwEncode(indices, 8));
  }

  // GIF Trailer
  pushBytes([0x3b]);

  const totalLen = chunks.reduce((s, c) => s + c.length, 0);
  const full = new Uint8Array(totalLen);
  let off = 0;
  for (const c of chunks) {
    full.set(c, off);
    off += c.length;
  }
  return new Blob([full.buffer], { type: "image/gif" });
}
