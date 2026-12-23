// Reading and writing image containers directly, without re-encoding the picture.
const ascii = (b: Uint8Array, at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n));
const concat = (parts: Uint8Array[]) => {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  parts.reduce((at, p) => (all.set(p, at), at + p.length), 0);
  return all;
};
const fail = (m: string): never => {
  throw new Error(m);
};
type Part = { type: string; start: number; end: number; data: number };

function parts(b: Uint8Array): { kind: "jpeg" | "png" | "webp"; list: Part[] } {
  const v = new DataView(b.buffer, b.byteOffset, b.length);
  const list: Part[] = [];
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 4 <= b.length && b[i] === 0xff) {
      if (b[i + 1] === 0xff) { i++; continue; }
      if (b[i + 1] === 0xda) break;
      const end = i + 2 + v.getUint16(i + 2);
      list.push({ type: "FF" + b[i + 1].toString(16).toUpperCase(), start: i, end, data: i + 4 });
      i = end;
    }
    list.push({ type: "SCAN", start: i, end: b.length, data: i });
    return { kind: "jpeg", list };
  }
  if (ascii(b, 1, 3) === "PNG") {
    for (let i = 8; i + 12 <= b.length; ) {
      const end = i + 12 + v.getUint32(i);
      list.push({ type: ascii(b, i + 4, 4), start: i, end, data: i + 8 });
      i = end;
    }
    return { kind: "png", list };
  }
  if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") {
    for (let i = 12; i + 8 <= b.length; ) {
      const size = v.getUint32(i + 4, true);
      list.push({ type: ascii(b, i, 4), start: i, end: i + 8 + size + (size % 2), data: i + 8 });
      i += 8 + size + (size % 2);
    }
    return { kind: "webp", list };
  }
  return fail("This reads JPEG, PNG and WebP photos. Convert other formats first.");
}
const isExif = (b: Uint8Array, p: Part) => p.type === "FFE1" && ascii(b, p.data, 4) === "Exif";
const exifStart = (b: Uint8Array) => {
  const p = parts(b).list.find((x) => isExif(b, x) || x.type === "eXIf" || x.type === "EXIF");
  return p ? p.data + (ascii(b, p.data, 4) === "Exif" ? 6 : 0) : -1;
};
const TAGS: Record<number, string> = { 0x010e: "Description", 0x010f: "Camera maker", 0x0110: "Camera model", 0x0112: "Orientation", 0x0131: "Software", 0x0132: "Changed", 0x013b: "Artist", 0x8298: "Copyright", 0x829a: "Exposure time", 0x829d: "Aperture", 0x8827: "ISO", 0x9003: "Taken", 0x9010: "Time zone", 0x920a: "Focal length (mm)", 0xa430: "Owner", 0xa431: "Camera serial number", 0xa434: "Lens" };

export function readExif(b: Uint8Array): Record<string, string | number> {
  const base = exifStart(b);
  const found: Record<string, string | number> = {};
  if (base < 0) return found;
  const v = new DataView(b.buffer, b.byteOffset + base, b.length - base);
  const le = v.getUint16(0) === 0x4949;
  const gps: Record<number, (string | number)[]> = {};
  const read = (at: number, depth: number, isGps = false) => {
    if (!at || depth > 3 || at + 2 > v.byteLength) return;
    const n = v.getUint16(at, le);
    for (let i = 0; i < n && at + 14 + i * 12 <= v.byteLength; i++) {
      const e = at + 2 + i * 12;
      const [tag, type, count] = [v.getUint16(e, le), v.getUint16(e + 2, le), v.getUint32(e + 4, le)];
      const size = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8][type] ?? 0;
      const where = size * count > 4 ? v.getUint32(e + 8, le) : e + 8;
      if (!size || where + size * count > v.byteLength) continue;
      if (tag === 0x8769 || tag === 0x8825) { read(v.getUint32(e + 8, le), depth + 1, tag === 0x8825); continue; }
      if (!isGps && !TAGS[tag]) continue;
      const values = type === 2 ? [new TextDecoder().decode(new Uint8Array(v.buffer, v.byteOffset + where, count)).replace(/\0[\s\S]*$/, "").trim()] : Array.from({ length: Math.min(count, 8) }, (_, k) => {
        const p = where + k * size;
        return type === 3 ? v.getUint16(p, le) : type === 4 ? v.getUint32(p, le) : type === 5 ? v.getUint32(p, le) / v.getUint32(p + 4, le) : type === 10 ? v.getInt32(p, le) / v.getInt32(p + 4, le) : v.getUint8(p);
      });
      if (isGps) gps[tag] = values;
      else if (values[0] !== "") found[TAGS[tag]] = tag === 0x829a && +values[0] < 1 ? `1/${Math.round(1 / +values[0])} s` : tag === 0x829d ? `f/${values[0]}` : values.join(", ");
    }
  };
  read(v.getUint32(4, le), 0);
  const degrees = (a?: (string | number)[], ref?: (string | number)[]) => (a ? (+a[0] + +(a[1] ?? 0) / 60 + +(a[2] ?? 0) / 3600) * (/[SW]/.test(String(ref?.[0])) ? -1 : 1) : NaN);
  const [lat, lon] = [degrees(gps[2], gps[1]), degrees(gps[4], gps[3])];
  if (Number.isFinite(lat) && Number.isFinite(lon)) found["GPS location"] = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
  return found;
}

/** Remove EXIF, GPS, XMP, IPTC and comments. The picture data is copied byte for byte. */
export function stripMetadata(b: Uint8Array): { bytes: Uint8Array; removed: number } {
  const { kind, list } = parts(b);
  const orientation = Number(readExif(b).Orientation ?? 1);
  const drop = (p: Part) => (kind === "jpeg" ? ["FFE1", "FFED", "FFFE"].includes(p.type) : kind === "png" ? ["tEXt", "zTXt", "iTXt", "eXIf", "tIME"].includes(p.type) : ["EXIF", "XMP "].includes(p.type));
  const keep = list.filter((p) => !drop(p)).map((p) => b.slice(p.start, p.end));
  const removed = list.length - keep.length;
  // Without this, phones' sideways photos would turn when their EXIF is removed.
  const tiff = [0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0];
  const turned = orientation > 1 && orientation < 9;
  if (kind === "jpeg") {
    if (turned) keep.splice(keep[0]?.[1] === 0xe0 ? 1 : 0, 0, new Uint8Array([0xff, 0xe1, 0, 8 + tiff.length, 0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff]));
    return { bytes: concat([b.slice(0, 2), ...keep]), removed };
  }
  if (kind === "png") return { bytes: concat([b.slice(0, 8), ...keep]), removed };
  for (const c of keep) if (ascii(c, 0, 4) === "VP8X") c[8] &= ~0x0c;
  const all = concat([b.slice(0, 12), ...keep]);
  new DataView(all.buffer).setUint32(4, all.length - 8, true);
  return { bytes: all, removed };
}

/** A Windows icon holding one PNG per size. */
export function encodeIco(images: { size: number; png: Uint8Array }[]) {
  const head = new Uint8Array(6 + images.length * 16);
  const v = new DataView(head.buffer);
  v.setUint16(2, 1, true);
  v.setUint16(4, images.length, true);
  let offset = head.length;
  images.forEach(({ size, png }, i) => {
    const at = 6 + i * 16;
    head[at] = head[at + 1] = size % 256;
    v.setUint16(at + 4, 1, true);
    v.setUint16(at + 6, 32, true);
    v.setUint32(at + 8, png.length, true);
    v.setUint32(at + 12, offset, true);
    offset += png.length;
  });
  return concat([head, ...images.map((x) => x.png)]);
}
