import { RANDOM_TOOLS, randomInt } from "../../../../mcp/random-engines.mjs";
import { fail, num, str, type Field, type Form, type Options } from "./types.ts";

const enc = (s: string) => new TextEncoder().encode(s);
const hex = (b: ArrayBuffer | Uint8Array<ArrayBuffer>) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
export const b64 = (b: ArrayBuffer | Uint8Array<ArrayBuffer>) => {
  const bytes = new Uint8Array(b);
  let s = "";
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
};
const unb64 = (s: string) => {
  try {
    return Uint8Array.from(atob(s.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  } catch {
    return fail("That is not valid Base64.");
  }
};
const b64url = (b: ArrayBuffer | Uint8Array<ArrayBuffer>) => b64(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// ---------- Hashes ----------
const SHA = ["SHA-256", "SHA-384", "SHA-512", "SHA-1"];
const digests = async (data: Uint8Array<ArrayBuffer>, key = ""): Promise<[string, string][]> =>
  Promise.all(
    SHA.map(async (name): Promise<[string, string]> => {
      if (!key) return [name, hex(await crypto.subtle.digest(name, data))];
      const k = await crypto.subtle.importKey("raw", enc(key), { name: "HMAC", hash: name }, false, ["sign"]);
      return ["HMAC " + name, hex(await crypto.subtle.sign("HMAC", k, data))];
    }),
  );

// ---------- Password encryption: "DMX1" + salt (16) + IV (12) + AES-256-GCM ciphertext ----------
const MAGIC = enc("DMX1");
const deriveKey = async (password: string, salt: Uint8Array<ArrayBuffer>, use: "encrypt" | "decrypt") =>
  crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 600000 }, await crypto.subtle.importKey("raw", enc(password), "PBKDF2", false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, [use]);
export async function encrypt(data: Uint8Array<ArrayBuffer>, password: string) {
  if (password.length < 8) fail("Use a password with at least 8 characters.");
  const [salt, iv] = [crypto.getRandomValues(new Uint8Array(16)), crypto.getRandomValues(new Uint8Array(12))];
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await deriveKey(password, salt, "encrypt"), data));
  const all = new Uint8Array(32 + body.length);
  all.set(MAGIC), all.set(salt, 4), all.set(iv, 20), all.set(body, 32);
  return all;
}
export async function decrypt(data: Uint8Array<ArrayBuffer>, password: string) {
  if (!password) fail("Enter the password.");
  const current = MAGIC.every((b, i) => data[i] === b);
  if (data.length < (current ? 48 : 28)) fail("This was not encrypted with Dropmill, or part of it is missing.");
  try {
    if (current) return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: data.slice(20, 32) }, await deriveKey(password, data.slice(4, 20), "decrypt"), data.slice(32)));
    // Messages made by older versions of Dropmill used the padded password itself as the key.
    const key = await crypto.subtle.importKey("raw", enc(password.padEnd(32, "0").slice(0, 32)), "AES-GCM", false, ["decrypt"]);
    return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: data.slice(0, 12) }, key, data.slice(12)));
  } catch {
    return fail("Wrong password, or the data was changed or cut short.");
  }
}
const password: Field = { key: "password", label: "Password (it cannot be recovered)", type: "password" };
const bytesOf = async (f?: File) => (f ? new Uint8Array(await f.arrayBuffer()) : fail("Choose a file."));

// ---------- Keys ----------
const pem = (b: ArrayBuffer | Uint8Array<ArrayBuffer>, label: string) => `-----BEGIN ${label}-----\n${b64(b).match(/.{1,64}/g)!.join("\n")}\n-----END ${label}-----`;
const join = (...parts: Uint8Array<ArrayBuffer>[]) => {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  parts.reduce((at, p) => (all.set(p, at), at + p.length), 0);
  return all;
};
const u32 = (n: number) => new Uint8Array([n >>> 24, n >>> 16, n >>> 8, n]);
const field = (b: Uint8Array<ArrayBuffer> | string) => {
  const bytes = typeof b === "string" ? enc(b) : b;
  return join(u32(bytes.length), bytes);
};
/** SSH writes big numbers with a leading zero when the top bit is set. */
const mpint = (b: Uint8Array<ArrayBuffer>) => field(b[0] & 0x80 ? join(new Uint8Array(1), b) : b);
const ALGS: [string, string][] = [["ed25519", "Ed25519"], ["rsa-2048", "RSA 2048"], ["rsa-3072", "RSA 3072"], ["rsa-4096", "RSA 4096"], ["p-256", "ECDSA P-256"], ["p-384", "ECDSA P-384"]];
export async function makeKeys(alg: string, comment: string) {
  const spec = alg === "ed25519" ? { name: "Ed25519" } : alg.startsWith("rsa") ? { name: "RSASSA-PKCS1-v1_5", modulusLength: +alg.slice(4), publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" } : { name: "ECDSA", namedCurve: alg.toUpperCase() };
  const pair = (await crypto.subtle.generateKey(spec, true, ["sign", "verify"])) as CryptoKeyPair;
  const [spki, pkcs8, jwk] = await Promise.all([crypto.subtle.exportKey("spki", pair.publicKey), crypto.subtle.exportKey("pkcs8", pair.privateKey), crypto.subtle.exportKey("jwk", pair.privateKey)]);
  const result = { publicPem: pem(spki, "PUBLIC KEY"), privatePem: pem(pkcs8, "PRIVATE KEY"), jwk: JSON.stringify(jwk, null, 2), sshPublic: "", sshPrivate: "" };
  if (alg === "ed25519") {
    const [pub, seed] = [unb64(jwk.x!), unb64(jwk.d!)];
    const blob = join(field("ssh-ed25519"), field(pub));
    const check = crypto.getRandomValues(new Uint8Array(4));
    let secret = join(check, check, blob, field(join(seed, pub)), field(comment));
    for (let i = 1; secret.length % 8; i++) secret = join(secret, new Uint8Array([i]));
    result.sshPublic = `ssh-ed25519 ${b64(blob)} ${comment}`.trim();
    result.sshPrivate = pem(join(enc("openssh-key-v1\0"), field("none"), field("none"), field(""), u32(1), field(blob), field(secret)), "OPENSSH PRIVATE KEY") + "\n";
  } else if (alg.startsWith("rsa")) {
    result.sshPublic = `ssh-rsa ${b64(join(field("ssh-rsa"), mpint(unb64(jwk.e!)), mpint(unb64(jwk.n!))))} ${comment}`.trim();
    result.sshPrivate = result.privatePem + "\n";
  }
  return result;
}
const file = (name: string, body: string) => ({ name, blob: new Blob([body], { type: "text/plain" }) });
const keyForm = (algs: [string, string][], view: "all" | "ssh" | "pem"): Form => ({
  input: "none",
  action: "Generate keys",
  fields: [{ key: "alg", label: "Key type", type: "select", choices: algs }, ...(view === "pem" ? [] : [{ key: "comment", label: "Comment (optional)", placeholder: "you@computer" }])],
  run: async ({ o }) => {
    const alg = str(o, "alg", algs[0][0]);
    const k = await makeKeys(alg, str(o, "comment").replace(/\s+/g, " ").trim());
    if (view === "ssh") {
      const name = alg === "ed25519" ? "id_ed25519" : "id_rsa";
      return { text: `${k.sshPublic}\n\n${k.sshPrivate}`, files: [file(name, k.sshPrivate), file(name + ".pub", k.sshPublic + "\n")], summary: "The private key has no passphrase. Add one with ssh-keygen -p." };
    }
    const parts = [k.publicPem, k.privatePem, ...(view === "all" ? [k.sshPublic, k.jwk] : [])].filter(Boolean);
    return { text: parts.join("\n\n"), files: [file("private.pem", k.privatePem + "\n"), file("public.pem", k.publicPem + "\n")], summary: "Keep the private key secret." };
  },
});

// ---------- One-time codes ----------
export async function totp(secret: string, at: number, digits = 6, period = 30, hash = "SHA-1") {
  const clean = secret.replace(/[\s=-]/g, "").toUpperCase();
  if (!clean || !/^[A-Z2-7]+$/.test(clean)) fail("The secret must be Base32: letters A to Z and digits 2 to 7.");
  const bits = Array.from(clean, (c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  const key = Uint8Array.from(bits.match(/.{8}/g) ?? fail("The secret is too short."), (b) => parseInt(b, 2));
  const counter = new Uint8Array(8);
  new DataView(counter.buffer).setBigUint64(0, BigInt(Math.floor(at / 1000 / period)));
  const mac = new DataView(await crypto.subtle.sign("HMAC", await crypto.subtle.importKey("raw", key, { name: "HMAC", hash }, false, ["sign"]), counter));
  return String((mac.getUint32(mac.getUint8(mac.byteLength - 1) & 15) & 0x7fffffff) % 10 ** digits).padStart(digits, "0");
}

const count = (value = 1): Field => ({ key: "count", label: "How many", type: "number", value, min: 1, max: 100 });
const random = (id: string, fields: Field[]): Form => ({ input: "none", again: "Generate again", fields: [...fields, count(id === "uuid-generator" || id === "nanoid-generator" ? 5 : 1)], run: ({ o }) => RANDOM_TOOLS[id](null, o) });
const size: Field = { key: "bytes", label: "Random bytes", type: "number", value: 32, min: 1, max: 1024 };
const length = (value: number, min: number, max: number): Field => ({ key: "length", label: "Length", type: "number", value, min, max });
const range = (o: Options, lo: number, hi: number) => {
  const [a, b] = [num(o, "min", lo), num(o, "max", hi)];
  if (!Number.isInteger(a) || !Number.isInteger(b) || b < a || b - a >= 2 ** 32) fail("Enter whole numbers, with the highest at least as large as the lowest.");
  return [a, b - a + 1];
};
const times = (o: Options, max = 1000) => {
  const n = num(o, "count", 1);
  return Number.isInteger(n) && n >= 1 && n <= max ? n : fail(`Choose from 1 to ${max}.`);
};

export const SECURITY_FORMS: Record<string, Form> = {
  "hash-generator": { input: "text", sample: "Dropmill", fields: [{ key: "key", label: "HMAC key (optional)" }], run: async ({ text, o }) => ({ text: (await digests(enc(text), str(o, "key"))).map((r) => r.join("\n")).join("\n\n") }) },
  "file-hash": {
    input: "files",
    fields: [{ key: "expected", label: "Expected hash, to verify a download (optional)" }],
    run: async ({ files, o }) => {
      const all = await digests(await bytesOf(files[0]));
      const wanted = str(o, "expected").trim().toLowerCase();
      const match = all.find(([, h]) => h === wanted);
      return { text: all.map((r) => r.join("\n")).join("\n\n"), summary: !wanted ? undefined : match ? `Match: this is the expected ${match[0]}.` : "NO MATCH. The file is different from the one that hash describes." };
    },
  },
  "encrypt-text": { input: "text", action: "Encrypt", sample: "", fields: [password], run: async ({ text, o }) => ({ text: b64(await encrypt(text ? enc(text) : fail("Enter a message."), str(o, "password"))) }) },
  "decrypt-text": { input: "text", action: "Decrypt", label: "Encrypted message", sample: "", fields: [password], run: async ({ text, o }) => ({ text: new TextDecoder().decode(await decrypt(unb64(text), str(o, "password"))) }) },
  "encrypt-file": { input: "files", action: "Encrypt", fields: [password], run: async ({ files, o }) => ({ files: [{ name: files[0].name + ".enc", blob: new Blob([await encrypt(await bytesOf(files[0]), str(o, "password"))]) }], summary: "AES-256-GCM. Without the password the file cannot be opened." }) },
  "decrypt-file": { input: "files", action: "Decrypt", fields: [password], run: async ({ files, o }) => ({ files: [{ name: files[0].name.replace(/\.enc$/i, "") || "decrypted", blob: new Blob([await decrypt(await bytesOf(files[0]), str(o, "password"))]) }], summary: "Decrypted" }) },
  "key-pair-generator": keyForm(ALGS, "all"),
  "ssh-key-generator": keyForm([ALGS[0], ALGS[3], ALGS[2]], "ssh"),
  "rsa-key-generator": keyForm([ALGS[2], ALGS[1], ALGS[3]], "pem"),
  "totp-generator": {
    input: "none",
    ticks: true,
    fields: [{ key: "secret", label: "Base32 secret or otpauth:// link", value: "JBSWY3DPEHPK3PXP" }],
    run: async ({ o }) => {
      let [secret, digits, period, hash] = [str(o, "secret").trim(), 6, 30, "SHA-1"];
      if (/^otpauth:/i.test(secret)) {
        const u = URL.canParse(secret) ? new URL(secret) : fail("That otpauth link is not valid.");
        if (!/^otpauth:\/\/totp\//i.test(secret)) fail("Only time-based (totp) links are supported.");
        secret = u.searchParams.get("secret") ?? "";
        digits = Number(u.searchParams.get("digits") ?? 6);
        period = Number(u.searchParams.get("period") ?? 30);
        hash = (u.searchParams.get("algorithm") ?? "SHA1").toUpperCase().replace(/^SHA-?/, "SHA-");
        if (![6, 7, 8].includes(digits) || !(period > 0) || !["SHA-1", "SHA-256", "SHA-512"].includes(hash)) fail("That otpauth link has settings that are not supported.");
      }
      const at = Date.now();
      return { rows: [["Code", await totp(secret, at, digits, period, hash)], ["Changes in", `${period - (Math.floor(at / 1000) % period)} s`], ["Next code", await totp(secret, at + period * 1000, digits, period, hash)]] };
    },
  },
  "jwt-generator": {
    input: "text",
    label: "Payload (JSON)",
    sample: '{\n  "sub": "user-1",\n  "role": "editor"\n}',
    fields: [{ key: "alg", label: "Algorithm", type: "select", choices: ["HS256", "HS384", "HS512"] }, { key: "secret", label: "Signing secret" }, { key: "minutes", label: "Expires after minutes (optional)", type: "number", value: 60 }],
    run: async ({ text, o }) => {
      let payload: Record<string, unknown> = {};
      try {
        payload = JSON.parse(text);
      } catch (e) {
        fail(`Invalid JSON: ${(e as Error).message}`);
      }
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) fail("The payload must be a JSON object.");
      const secret = str(o, "secret") || fail("Enter a signing secret.");
      const alg = str(o, "alg", "HS256");
      const iat = Math.floor(Date.now() / 1000);
      const claims = { ...payload, iat, ...(o.minutes === undefined ? {} : { exp: iat + Math.round(num(o, "minutes", 60) * 60) }) };
      const body = [{ alg, typ: "JWT" }, claims].map((x) => b64url(enc(JSON.stringify(x)))).join(".");
      const key = await crypto.subtle.importKey("raw", enc(secret), { name: "HMAC", hash: "SHA-" + alg.slice(2) }, false, ["sign"]);
      const need = +alg.slice(2) / 8;
      return { text: `${body}.${b64url(await crypto.subtle.sign("HMAC", key, enc(body)))}`, summary: enc(secret).length < need ? `For real use, choose a secret of at least ${need} characters.` : undefined };
    },
  },
  "uuid-generator": random("uuid-generator", [{ key: "version", label: "Version", type: "select", choices: [["4", "v4 (random)"], ["7", "v7 (sorts by time)"]] }]),
  "nanoid-generator": random("nanoid-generator", [length(21, 4, 256)]),
  "password-generator": random("password-generator", [length(24, 8, 128), { key: "symbols", label: "Include symbols", type: "checkbox", value: true }]),
  "passphrase-generator": random("passphrase-generator", [{ key: "words", label: "Words", type: "number", value: 7, min: 4, max: 20 }, { key: "separator", label: "Separator", value: "-" }]),
  "random-string": random("random-string", [length(32, 1, 4096), { key: "alphabet", label: "Characters to use (empty for letters and digits)" }]),
  "secret-generator": random("secret-generator", [size, { key: "encoding", label: "Format", type: "select", choices: ["hex", "base64", "base64url"] }]),
  "random-hex": random("random-hex", [size]),
  "random-base64": random("random-base64", [size]),
  "pin-generator": random("pin-generator", [length(6, 3, 32)]),
  "random-number": {
    input: "none",
    again: "Generate again",
    fields: [{ key: "min", label: "Lowest", type: "number", value: 1 }, { key: "max", label: "Highest", type: "number", value: 100 }, { key: "count", label: "How many", type: "number", value: 1, min: 1, max: 1000 }, { key: "unique", label: "No repeats", type: "checkbox" }, { key: "sorted", label: "Sort", type: "checkbox" }],
    run: ({ o }) => {
      const [low, span] = range(o, 1, 100);
      const n = times(o);
      if (o.unique && n > span) fail(`There are only ${span} different numbers in that range.`);
      const list: number[] = [];
      const seen = new Set<number>();
      while (list.length < n) {
        const x = low + randomInt(span);
        if (o.unique && seen.has(x)) continue;
        seen.add(x), list.push(x);
      }
      if (o.sorted) list.sort((a, b) => a - b);
      return { text: list.join("\n") };
    },
  },
  "random-picker": {
    input: "text",
    again: "Pick again",
    label: "Names or options, one per line",
    sample: "Ada\nGrace\nLinus\nMargaret",
    fields: [{ key: "count", label: "Winners", type: "number", value: 1, min: 1 }],
    run: ({ text, o }) => {
      const pool = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const n = times(o, Math.max(1, pool.length));
      if (!pool.length) fail("Enter at least one option.");
      return { text: Array.from({ length: n }, () => pool.splice(randomInt(pool.length), 1)[0]).join("\n") };
    },
  },
  "dice-roller": {
    input: "none",
    again: "Roll again",
    fields: [{ key: "sides", label: "Dice", type: "select", value: "6", choices: [["2", "Coin"], ["4", "d4"], ["6", "d6"], ["8", "d8"], ["10", "d10"], ["12", "d12"], ["20", "d20"], ["100", "d100"]] }, { key: "count", label: "How many", type: "number", value: 2, min: 1, max: 100 }],
    run: ({ o }) => {
      const sides = num(o, "sides", 6);
      const rolls = Array.from({ length: times(o, 100) }, () => 1 + randomInt(sides));
      if (sides === 2) return { rows: [["Flips", rolls.map((r) => (r === 1 ? "Heads" : "Tails")).join(", ")], ["Heads", rolls.filter((r) => r === 1).length]] };
      return { rows: [["Rolls", rolls.join(", ")], ["Total", rolls.reduce((a, b) => a + b)]] };
    },
  },
};
