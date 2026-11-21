import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "security",
  "name": "Security",
  "title": "Privacy & security",
  "description": "Passwords, secrets, metadata removal and redaction.",
  "accent": "red"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "password-generator",
    "name": "Password Generator",
    "description": "Strong random passwords with entropy estimate",
    "category": "security",
    "alsoIn": [],
    "impl": "password-generator",
    "preset": {
      "mode": "password"
    },
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "password",
      "generator",
      "random",
      "strong password",
      "secure"
    ],
    "isNew": false
  },
  {
    "id": "passphrase-generator",
    "name": "Passphrase Generator",
    "description": "Memorable multi-word passphrases",
    "category": "security",
    "alsoIn": [],
    "impl": "password-generator",
    "preset": {
      "mode": "passphrase"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "passphrase",
      "diceware",
      "words",
      "memorable password",
      "xkcd"
    ],
    "isNew": false
  },
  {
    "id": "random-string",
    "name": "Random String Generator",
    "description": "Random strings from any character set",
    "category": "security",
    "alsoIn": [
      "developer"
    ],
    "impl": "password-generator",
    "preset": {
      "mode": "random"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "random string",
      "token",
      "characters",
      "alphanumeric",
      "generator"
    ],
    "isNew": false
  },
  {
    "id": "secret-generator",
    "name": "Secret Key Generator",
    "description": "256-bit keys as hex, Base64 or Base64URL",
    "category": "security",
    "alsoIn": [
      "developer"
    ],
    "impl": "password-generator",
    "preset": {
      "mode": "secret"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "secret",
      "api key",
      "jwt secret",
      "256 bit",
      "hex key",
      "session secret",
      "crypto key"
    ],
    "isNew": false
  },
  {
    "id": "exif-viewer",
    "name": "EXIF Viewer",
    "description": "See exactly what your photos reveal",
    "category": "security",
    "alsoIn": [],
    "impl": "image-metadata",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "exif viewer",
      "gps",
      "camera",
      "location",
      "photo metadata"
    ],
    "isNew": false
  },
  {
    "id": "exif-remover",
    "name": "EXIF Remover",
    "description": "Remove location and camera data from photos",
    "category": "security",
    "alsoIn": [],
    "impl": "image-metadata",
    "preset": {
      "strip": true
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "exif remover",
      "remove gps",
      "strip location",
      "privacy",
      "anonymize photo"
    ],
    "isNew": false
  },
  {
    "id": "text-redactor",
    "name": "Text Redactor",
    "description": "Black out emails, phone numbers, cards and names",
    "category": "security",
    "alsoIn": [
      "text"
    ],
    "impl": "text-redactor",
    "preset": null,
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 20,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "redact",
      "anonymize",
      "pii",
      "censor",
      "mask",
      "black out",
      "gdpr"
    ],
    "isNew": false
  },
  {
    "id": "jwt-inspect",
    "name": "Token Inspector",
    "description": "Check a JWT’s claims and expiry before using it",
    "category": "security",
    "alsoIn": [],
    "impl": "jwt-decoder",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "token",
      "expiry",
      "claims",
      "inspect jwt",
      "oauth"
    ],
    "isNew": false
  },
  {
    "id": "random-hex",
    "name": "Random Hex Generator",
    "description": "Secure random hexadecimal strings",
    "category": "security",
    "alsoIn": [],
    "impl": "password-generator",
    "preset": {
      "mode": "random",
      "alphabet": "hex"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "random hex",
      "hex string",
      "token",
      "nonce"
    ],
    "isNew": false
  },
  {
    "id": "random-base64",
    "name": "Random Base64 / Key Generator",
    "description": "Secure random bytes as hex, Base64 and Base64URL",
    "category": "security",
    "alsoIn": [],
    "impl": "password-generator",
    "preset": {
      "mode": "secret"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "random base64",
      "base64 key",
      "api key",
      "session key",
      "random bytes"
    ],
    "isNew": false
  },
  {
    "id": "pin-generator",
    "name": "PIN Generator",
    "description": "Random numeric PINs",
    "category": "security",
    "alsoIn": [],
    "impl": "password-generator",
    "preset": {
      "mode": "random",
      "alphabet": "digits"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pin",
      "pin code",
      "numeric code",
      "otp"
    ],
    "isNew": false
  },
  {
    "id": "file-hash",
    "name": "File Hash / Checksum",
    "description": "SHA-256, SHA-384, SHA-512 and SHA-1 of any file, verify downloads",
    "category": "security",
    "alsoIn": [
      "files",
      "developer"
    ],
    "impl": "hash-generator",
    "preset": {
      "tab": "file"
    },
    "accepts": [
      "any"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 15,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "checksum",
      "file hash",
      "sha256 file",
      "verify download",
      "sha256sum",
      "integrity"
    ],
    "isNew": false
  },
  {
    "id": "encrypt-file",
    "name": "Encrypt File",
    "description": "Lock any file with a password (AES-256-GCM)",
    "category": "security",
    "alsoIn": [
      "files"
    ],
    "impl": "encryptor",
    "preset": {
      "tab": "file",
      "dir": "encrypt"
    },
    "accepts": [
      "any"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 12,
    "multiPriority": null,
    "hint": null,
    "related": [
      "decrypt-file",
      "encrypt-text",
      "pdf-protect"
    ],
    "keywords": [
      "encrypt file",
      "password protect file",
      "aes",
      "aes-256",
      "secure file",
      "lock file",
      "encryption"
    ],
    "isNew": false
  },
  {
    "id": "decrypt-file",
    "name": "Decrypt File",
    "description": "Open a .enc file encrypted with Encrypt File",
    "category": "security",
    "alsoIn": [
      "files"
    ],
    "impl": "encryptor",
    "preset": {
      "tab": "file",
      "dir": "decrypt"
    },
    "accepts": [
      "any"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "decrypt file",
      "open enc file",
      "unlock file",
      "decryption"
    ],
    "isNew": false
  },
  {
    "id": "encrypt-text",
    "name": "Encrypt Text",
    "description": "Turn a message into password-protected Base64",
    "category": "security",
    "alsoIn": [
      "text"
    ],
    "impl": "encryptor",
    "preset": {
      "tab": "text",
      "dir": "encrypt"
    },
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "encrypt text",
      "secret message",
      "encrypt message",
      "password text",
      "cipher"
    ],
    "isNew": false
  },
  {
    "id": "decrypt-text",
    "name": "Decrypt Text",
    "description": "Read a message encrypted with Encrypt Text",
    "category": "security",
    "alsoIn": [
      "text"
    ],
    "impl": "encryptor",
    "preset": {
      "tab": "text",
      "dir": "decrypt"
    },
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "decrypt text",
      "decrypt message",
      "secret message"
    ],
    "isNew": false
  },
  {
    "id": "totp-generator",
    "name": "2FA Code Generator (TOTP)",
    "description": "Live authenticator codes from a secret or otpauth:// link, plus setup QR codes",
    "category": "security",
    "alsoIn": [
      "developer"
    ],
    "impl": "totp-generator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "2fa",
      "totp",
      "authenticator",
      "one-time password",
      "otp",
      "google authenticator",
      "mfa",
      "otpauth",
      "2fa code"
    ],
    "isNew": false
  },
  {
    "id": "key-pair-generator",
    "name": "Key Pair Generator",
    "description": "Ed25519, RSA and ECDSA keys as OpenSSH, PEM and JWK",
    "category": "security",
    "alsoIn": [
      "developer"
    ],
    "impl": "key-generator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "ssh-key-generator",
      "rsa-key-generator",
      "jwt-generator"
    ],
    "keywords": [
      "key pair",
      "public key",
      "private key",
      "pem",
      "jwk",
      "ecdsa",
      "ed25519",
      "keygen"
    ],
    "isNew": false
  },
  {
    "id": "ssh-key-generator",
    "name": "SSH Key Generator",
    "description": "id_ed25519 / id_rsa key pairs ready for ~/.ssh and GitHub",
    "category": "security",
    "alsoIn": [
      "developer"
    ],
    "impl": "key-generator",
    "preset": {
      "alg": "ed25519",
      "view": "ssh"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "ssh key",
      "ssh-keygen",
      "id_rsa",
      "id_ed25519",
      "authorized_keys",
      "github ssh key",
      "openssh"
    ],
    "isNew": false
  },
  {
    "id": "rsa-key-generator",
    "name": "RSA Key Generator",
    "description": "2048–4096-bit RSA keys in PEM (SPKI / PKCS#8)",
    "category": "security",
    "alsoIn": [
      "developer"
    ],
    "impl": "key-generator",
    "preset": {
      "alg": "rsa-3072",
      "view": "pem"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "rsa key",
      "rsa 2048",
      "rsa 4096",
      "pem key",
      "openssl genrsa",
      "pkcs8"
    ],
    "isNew": false
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
