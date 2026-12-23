// Random generators shared by the MCP server and the web app, using the Web Crypto random source.
const text = (value, summary) => ({ text: value, summary });
const fail = (message) => {
  throw new Error(message);
};
const whole = (value, name, min, max) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : fail(`options.${name} must be a whole number from ${min} to ${max}.`);
};
const bytes = (n) => crypto.getRandomValues(new Uint8Array(n));
/** A fair number from 0 to max - 1. Values that would favor low numbers are drawn again. */
export function randomInt(max) {
  const limit = 2 ** 32 - (2 ** 32 % max);
  let n;
  do n = crypto.getRandomValues(new Uint32Array(1))[0];
  while (n >= limit);
  return n % max;
}
function encodeBytes(b, encoding) {
  if (encoding === "hex") return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  const s = btoa(String.fromCharCode(...b));
  return encoding === "base64url" ? s.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : s;
}
const pick = (chars, length) => Array.from({ length }, () => chars[randomInt(chars.length)]).join("");
const LOWER = "abcdefghijkmnpqrstuvwxyz";
const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const WORDS = [
  ...new Set(
    `acorn actor agent album alarm amber anchor angle apple apron arrow atlas autumn bacon badge bagel baker bamboo banjo barrel basil basket beacon beaver bench berry birch blanket blossom bonnet border bottle branch bread breeze brick bridge bronze brush bubble bucket butter button cabin cactus camel camera candle canoe canyon carbon carpet carrot castle cedar cello chalk cherry chess chimney cider cinema circle citrus clay cliff clock cloud clover cobalt cocoa comet compass copper coral cotton cradle crane crater cricket crystal daisy dancer denim desert diamond dolphin domino donkey dragon drum eagle easel echo ember engine falcon feather fern ferry fiddle flame flute forest fossil fountain fox galaxy garden garlic ginger glacier glove goblet granite grape guitar hammer harbor harvest hazel hedge helmet heron hickory honey horizon hornet iceberg igloo indigo island ivory jacket jaguar jasmine jigsaw jungle kayak kettle kitten koala ladder lagoon lantern lava lemon lily linen lizard lobster locket lotus magnet mango maple marble marsh meadow melon meteor mirror mitten monsoon mosaic mountain muffin nectar needle nickel nutmeg oasis ocean olive onion opal orbit orchid otter oyster paddle panda papaya parrot peach pebble pelican pencil pepper piano pickle pigeon pillow pilot planet plum pocket pollen pony poppy prairie prism pumpkin puzzle quartz quilt rabbit radish raven reef ribbon river robin rocket saddle saffron salmon sandal sapphire satin scarf seashell shadow silver sketch sparrow spice spruce squid stone sunset swan tablet teapot temple thistle thunder tiger timber toast tomato topaz tulip tunnel turtle valley vanilla velvet violet violin walnut walrus willow window winter wizard yogurt zebra zephyr`.split(" "),
  ),
];
const bits = (n) => `about ${Math.floor(n)} bits of entropy`;
const COUNT = (o, fallback = 1) => whole(o.count ?? fallback, "count", 1, 100);
const repeat = (o, make, fallback) => Array.from({ length: COUNT(o, fallback) }, make).join("\n");
const randomBytes = (fallback) => (args, o) => {
  const n = whole(o.bytes ?? 32, "bytes", 1, 1024);
  const encoding = String(o.encoding ?? fallback);
  if (!["hex", "base64", "base64url"].includes(encoding)) fail("options.encoding must be hex, base64 or base64url.");
  return text(repeat(o, () => encodeBytes(bytes(n), encoding)), `${n * 8} random bits, ${encoding}`);
};
function uuid7() {
  const b = bytes(16);
  for (let i = 0, t = Date.now(); i < 6; i++, t = Math.floor(t / 256)) b[5 - i] = t % 256;
  b[6] = (b[6] & 0x0f) | 0x70;
  b[8] = (b[8] & 0x3f) | 0x80;
  return encodeBytes(b, "hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

/** tool id -> (unused, options) => result */
export const RANDOM_TOOLS = {
  "uuid-generator": (args, o) => {
    const version = String(o.version ?? "4").replace(/^v/i, "");
    if (version !== "4" && version !== "7") fail("options.version must be 4 or 7.");
    return text(repeat(o, version === "7" ? uuid7 : () => crypto.randomUUID(), 5));
  },
  "nanoid-generator": (args, o) => {
    const length = whole(o.length ?? 21, "length", 4, 256);
    const alphabet = String(o.alphabet ?? "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-");
    if (new Set(alphabet).size < 2) fail("options.alphabet needs at least two different characters.");
    return text(repeat(o, () => pick(alphabet, length), 5));
  },
  "password-generator": (args, o) => {
    const length = whole(o.length ?? 24, "length", 8, 128);
    const sets = [LOWER, UPPER, "23456789", ...(o.symbols === false ? [] : ["!@#$%^&*_-"])];
    const all = sets.join("");
    const make = () => {
      let p;
      do p = pick(all, length);
      while (!sets.every((s) => [...p].some((c) => s.includes(c))));
      return p;
    };
    return text(repeat(o, make), bits(length * Math.log2(all.length)));
  },
  "passphrase-generator": (args, o) => {
    const n = whole(o.words ?? 7, "words", 4, 20);
    return text(repeat(o, () => Array.from({ length: n }, () => WORDS[randomInt(WORDS.length)]).join(String(o.separator ?? "-"))), bits(n * Math.log2(WORDS.length)));
  },
  "random-string": (args, o) => {
    const alphabet = [...new Set(String(o.alphabet ?? "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"))].join("");
    const length = whole(o.length ?? 32, "length", 1, 4096);
    return text(repeat(o, () => pick(alphabet || fail("options.alphabet is empty."), length)), bits(length * Math.log2(alphabet.length)));
  },
  "pin-generator": (args, o) => text(repeat(o, () => pick("0123456789", whole(o.length ?? 6, "length", 3, 32)))),
  "secret-generator": randomBytes("hex"),
  "random-hex": randomBytes("hex"),
  "random-base64": randomBytes("base64"),
};
