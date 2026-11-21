import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "social",
  "name": "Social",
  "title": "Social media tools",
  "description": "Post images, captions, hashtags and character limits for every platform.",
  "accent": "purple"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "social-image-maker",
    "name": "Social Image Maker",
    "description": "Post images for every platform, photo, background, headline",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 35,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "social image",
      "post image",
      "graphic",
      "banner",
      "canva",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "social-image-resizer",
    "name": "Social Image Resizer",
    "description": "Fit a photo to any platform size with safe areas",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": {
      "size": "instagram-post",
      "resize": true
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 28,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "resize for instagram",
      "social resize",
      "crop for social",
      "aspect ratio",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "instagram-post-image",
    "name": "Instagram Post (1080×1080)",
    "description": "Square posts",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": {
      "size": "instagram-post"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "instagram",
      "ig",
      "square post",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "instagram-story-image",
    "name": "Instagram Story (1080×1920)",
    "description": "Stories and Reels covers with safe areas",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": {
      "size": "instagram-story"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "instagram story",
      "reels",
      "story",
      "9:16",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "x-post-image",
    "name": "X / Twitter Post Image (1600×900)",
    "description": "In-feed images that don’t get cropped",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": {
      "size": "x-post"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "twitter",
      "x",
      "tweet image",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "x-header-image",
    "name": "X / Twitter Header (1500×500)",
    "description": "Profile header with avatar overlap guide",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": {
      "size": "x-header"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "twitter header",
      "x header",
      "banner",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "linkedin-post-image",
    "name": "LinkedIn Post (1200×627)",
    "description": "Feed images and article covers",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": {
      "size": "linkedin-post"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "linkedin",
      "linkedin post",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "linkedin-banner-image",
    "name": "LinkedIn Banner (1584×396)",
    "description": "Profile background banner",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": {
      "size": "linkedin-banner"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "linkedin banner",
      "linkedin cover",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "youtube-thumbnail-image",
    "name": "YouTube Thumbnail (1280×720)",
    "description": "Bold thumbnails with big readable text",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": {
      "size": "youtube-thumbnail"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "youtube thumbnail",
      "thumbnail",
      "yt",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "youtube-banner-image",
    "name": "YouTube Banner (2560×1440)",
    "description": "Channel art with the TV/desktop/mobile safe area",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": {
      "size": "youtube-banner"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "youtube banner",
      "channel art",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "og-image-maker",
    "name": "Open Graph Image (1200×630)",
    "description": "Link-preview images for websites and blogs",
    "category": "social",
    "alsoIn": [
      "developer"
    ],
    "impl": "social-image",
    "preset": {
      "size": "og-image"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "og image",
      "open graph",
      "link preview",
      "meta image",
      "social card",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "profile-picture-maker",
    "name": "Profile Picture Maker",
    "description": "Square or round avatars from any photo",
    "category": "social",
    "alsoIn": [],
    "impl": "social-image",
    "preset": {
      "size": "profile"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-image-maker",
      "social-image-resizer",
      "social-character-counter"
    ],
    "keywords": [
      "profile picture",
      "avatar",
      "pfp",
      "round",
      "circle crop",
      "social",
      "post",
      "template",
      "size"
    ],
    "isNew": false
  },
  {
    "id": "social-character-counter",
    "name": "Social Character Counter",
    "description": "Live limits for X, Instagram, LinkedIn, TikTok, YouTube, SEO and SMS",
    "category": "social",
    "alsoIn": [],
    "impl": "social-text",
    "preset": {
      "mode": "counter"
    },
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "caption-formatter",
      "hashtag-formatter",
      "word-counter"
    ],
    "keywords": [
      "character counter",
      "character limit",
      "tweet length",
      "280",
      "caption length",
      "meta description length"
    ],
    "isNew": false
  },
  {
    "id": "caption-formatter",
    "name": "Caption Formatter",
    "description": "Instagram-safe line breaks and tidy hashtags",
    "category": "social",
    "alsoIn": [],
    "impl": "social-text",
    "preset": {
      "mode": "caption"
    },
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "caption",
      "instagram caption",
      "line breaks",
      "spacing",
      "format caption"
    ],
    "isNew": false
  },
  {
    "id": "line-break-formatter",
    "name": "Line Break Formatter",
    "description": "Keep blank lines in Instagram and LinkedIn posts",
    "category": "social",
    "alsoIn": [],
    "impl": "social-text",
    "preset": {
      "mode": "caption"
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
      "line break",
      "instagram line break",
      "paragraph",
      "blank line",
      "spacing"
    ],
    "isNew": false
  },
  {
    "id": "hashtag-formatter",
    "name": "Hashtag Formatter",
    "description": "Turn words into clean, unique #CamelCase hashtags",
    "category": "social",
    "alsoIn": [],
    "impl": "social-text",
    "preset": {
      "mode": "hashtags"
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
      "hashtag",
      "hashtags",
      "hashtag generator",
      "format hashtags",
      "#"
    ],
    "isNew": false
  },
  {
    "id": "thread-splitter",
    "name": "Thread Splitter",
    "description": "Split long text into numbered posts for X, Threads, Bluesky or Mastodon",
    "category": "social",
    "alsoIn": [],
    "impl": "thread-splitter",
    "preset": null,
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "social-character-counter",
      "caption-formatter"
    ],
    "keywords": [
      "thread maker",
      "tweet splitter",
      "thread splitter",
      "tweetstorm",
      "split text into tweets",
      "threads",
      "bluesky thread"
    ],
    "isNew": false
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
