import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "sharing",
  "name": "P2P & Share",
  "title": "Peer-to-peer & presets",
  "description": "Transfer files directly between browsers over WebRTC DataChannels and build preset deep-links.",
  "accent": "blue"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "p2p-webrtc-drop",
    "name": "P2P Direct WebRTC File Drop",
    "description": "Exchange encrypted peer-to-peer WebRTC SDP offers without touching a relay server",
    "category": "sharing",
    "alsoIn": [
      "files",
      "security"
    ],
    "impl": "p2p-webrtc-drop",
    "preset": null,
    "accepts": [
      "any"
    ],
    "multiple": true,
    "featured": true,
    "action": true,
    "priority": 100,
    "multiPriority": null,
    "hint": "Serverless RTCDataChannel handshake",
    "related": [
      "zip-creator",
      "preset-url-builder"
    ],
    "keywords": [
      "p2p",
      "webrtc",
      "share",
      "transfer",
      "airdrop",
      "direct",
      "peer"
    ],
    "isNew": true
  },
  {
    "id": "preset-url-builder",
    "name": "Shareable Preset URL Builder",
    "description": "Generate deep-link hash URLs (#tool=...&preset=...) to share preconfigured Panokit tools",
    "category": "sharing",
    "alsoIn": [
      "developer",
      "utilities"
    ],
    "impl": "preset-url-builder",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 92,
    "multiPriority": null,
    "hint": "Zero-backend state encoding in URL hash",
    "related": [
      "qr-generator",
      "p2p-webrtc-drop"
    ],
    "keywords": [
      "preset",
      "url",
      "deeplink",
      "share",
      "link",
      "config"
    ],
    "isNew": true
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
