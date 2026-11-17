import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "media",
  "name": "Media",
  "title": "Media tools",
  "description": "Inspect and trim audio, extract video frames, make GIFs.",
  "accent": "purple"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "audio-inspector",
    "name": "Audio Inspector",
    "description": "Preview audio, inspect duration and view the decoded waveform",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-inspector",
    "preset": null,
    "accepts": [
      "audio"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 90,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "audio",
      "metadata",
      "mp3",
      "wav",
      "duration",
      "sample rate",
      "bitrate",
      "id3",
      "tags",
      "audio format"
    ],
    "isNew": false
  },
  {
    "id": "audio-waveform",
    "name": "Waveform Viewer",
    "description": "Render a waveform image for any audio file",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-inspector",
    "preset": {
      "focus": "waveform"
    },
    "accepts": [
      "audio"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 60,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "waveform",
      "audio visualization",
      "peaks",
      "png waveform"
    ],
    "isNew": false
  },
  {
    "id": "audio-trimmer",
    "name": "Audio Trimmer",
    "description": "Cut a section of audio and save it as WAV",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-trimmer",
    "preset": null,
    "accepts": [
      "audio"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 80,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "trim audio",
      "cut",
      "clip",
      "ringtone",
      "wav",
      "fade"
    ],
    "isNew": false
  },
  {
    "id": "video-inspector",
    "name": "Video Metadata",
    "description": "Duration, resolution and frame preview",
    "category": "media",
    "alsoIn": [],
    "impl": "video-frames",
    "preset": {
      "focus": "info"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 70,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "video metadata",
      "duration",
      "resolution",
      "mp4",
      "webm",
      "info"
    ],
    "isNew": false
  },
  {
    "id": "video-frames",
    "name": "Video Frame Extractor",
    "description": "Save frames at any time or interval as images",
    "category": "media",
    "alsoIn": [],
    "impl": "video-frames",
    "preset": null,
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 85,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "frames",
      "extract frames",
      "still",
      "screenshot video",
      "png from video",
      "frame grabber"
    ],
    "isNew": false
  },
  {
    "id": "video-thumbnails",
    "name": "Video Thumbnails",
    "description": "A grid of evenly spaced thumbnails from a video",
    "category": "media",
    "alsoIn": [],
    "impl": "video-frames",
    "preset": {
      "focus": "sheet"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 60,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "thumbnails",
      "thumbnail generator",
      "storyboard",
      "preview grid",
      "contact sheet video"
    ],
    "isNew": false
  },
  {
    "id": "video-to-gif",
    "name": "Video to GIF",
    "description": "Turn a short clip into an animated GIF",
    "category": "media",
    "alsoIn": [],
    "impl": "video-to-gif",
    "preset": null,
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 75,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "gif",
      "video to gif",
      "animated",
      "meme",
      "clip",
      "mp4 to gif"
    ],
    "isNew": false
  },
  {
    "id": "gif-frames",
    "name": "GIF Frame Extractor",
    "description": "Split an animated GIF into individual frames",
    "category": "media",
    "alsoIn": [
      "images"
    ],
    "impl": "gif-frames",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 15,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "gif frames",
      "split gif",
      "extract frames",
      "animated gif",
      "sprite"
    ],
    "isNew": false
  },
  {
    "id": "audio-spectrogram",
    "name": "Audio Spectrogram",
    "description": "See frequencies over time; find the dominant pitch",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-spectrogram",
    "preset": null,
    "accepts": [
      "audio"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 40,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "spectrogram",
      "frequency",
      "spectrum",
      "fft",
      "audio visualization",
      "pitch"
    ],
    "isNew": false
  },
  {
    "id": "extract-audio",
    "name": "Extract Audio from Video",
    "description": "Save a video’s soundtrack as WAV (trim and fade optional)",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-trimmer",
    "preset": {
      "source": "video"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 55,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "extract audio",
      "video to audio",
      "mp4 to wav",
      "rip audio",
      "soundtrack"
    ],
    "isNew": false
  },
  {
    "id": "audio-volume",
    "name": "Change Audio Volume",
    "description": "Make audio louder or quieter, with fades",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-trimmer",
    "preset": null,
    "accepts": [
      "audio"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "volume",
      "louder",
      "quieter",
      "gain",
      "normalize",
      "amplify"
    ],
    "isNew": false
  },
  {
    "id": "audio-fade",
    "name": "Audio Fade In / Out",
    "description": "Add smooth fades to a clip",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-trimmer",
    "preset": null,
    "accepts": [
      "audio"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "fade in",
      "fade out",
      "audio fade"
    ],
    "isNew": false
  },
  {
    "id": "video-trim",
    "name": "Trim Video",
    "description": "Cut a clip out of a video and save it (re-encoded in real time)",
    "category": "media",
    "alsoIn": [],
    "impl": "video-editor",
    "preset": {
      "focus": "trim"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 65,
    "multiPriority": null,
    "hint": "Re-encoding happens in real time with your browser’s encoder: a 30-second clip takes about 30 seconds.",
    "related": [],
    "keywords": [
      "trim video",
      "cut video",
      "clip video",
      "shorten video"
    ],
    "isNew": false
  },
  {
    "id": "video-crop",
    "name": "Crop Video",
    "description": "Crop to 1:1, 9:16, 4:5 or 16:9",
    "category": "media",
    "alsoIn": [],
    "impl": "video-editor",
    "preset": {
      "focus": "crop"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "crop video",
      "vertical video",
      "square video",
      "reels",
      "tiktok"
    ],
    "isNew": false
  },
  {
    "id": "video-compress",
    "name": "Compress Video",
    "description": "Smaller video by lowering resolution and bitrate",
    "category": "media",
    "alsoIn": [],
    "impl": "video-editor",
    "preset": {
      "focus": "compress"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 60,
    "multiPriority": null,
    "hint": "Uses the browser’s built-in encoder in real time. Output is WebM (or MP4 in Safari).",
    "related": [],
    "keywords": [
      "compress video",
      "reduce video size",
      "smaller video",
      "video compressor"
    ],
    "isNew": false
  },
  {
    "id": "video-resize",
    "name": "Resize Video",
    "description": "Scale a video down to any size",
    "category": "media",
    "alsoIn": [],
    "impl": "video-editor",
    "preset": {
      "focus": "compress"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "resize video",
      "scale video",
      "720p",
      "downscale"
    ],
    "isNew": false
  },
  {
    "id": "mute-video",
    "name": "Remove Audio from Video",
    "description": "A silent copy of your video",
    "category": "media",
    "alsoIn": [],
    "impl": "video-editor",
    "preset": {
      "focus": "trim"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Tick “Remove audio” before exporting.",
    "related": [],
    "keywords": [
      "mute video",
      "remove audio",
      "silent video"
    ],
    "isNew": false
  },
  {
    "id": "gif-maker-media",
    "name": "Images to GIF",
    "description": "Turn a set of images into an animated GIF",
    "category": "media",
    "alsoIn": [],
    "impl": "gif-maker",
    "preset": null,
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
      "images to gif",
      "gif",
      "animation"
    ],
    "isNew": false
  },
  {
    "id": "screen-recorder",
    "name": "Screen Recorder",
    "description": "Record a screen, window or tab with browser-supported shared audio",
    "category": "media",
    "alsoIn": [],
    "impl": "recorder",
    "preset": {
      "mode": "screen"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Desktop browsers only. Your recording stays in this tab until you download it.",
    "related": [
      "webcam-recorder",
      "voice-recorder",
      "video-trim"
    ],
    "keywords": [
      "screen recorder",
      "record screen",
      "screen capture",
      "screencast",
      "record tab",
      "loom",
      "screen video"
    ],
    "isNew": false
  },
  {
    "id": "webcam-recorder",
    "name": "Webcam Recorder",
    "description": "Record video from your camera and microphone",
    "category": "media",
    "alsoIn": [],
    "impl": "recorder",
    "preset": {
      "mode": "webcam"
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
      "webcam recorder",
      "record webcam",
      "camera recorder",
      "video message",
      "record video"
    ],
    "isNew": false
  },
  {
    "id": "voice-recorder",
    "name": "Voice Recorder",
    "description": "Record microphone audio and save it in your browser’s recording format",
    "category": "media",
    "alsoIn": [],
    "impl": "recorder",
    "preset": {
      "mode": "voice"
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
      "voice recorder",
      "audio recorder",
      "record audio",
      "microphone",
      "dictaphone",
      "voice memo",
      "mic test"
    ],
    "isNew": false
  },
  {
    "id": "webcam-photo",
    "name": "Webcam Photo",
    "description": "Take a photo with an optional shutter delay",
    "category": "media",
    "alsoIn": [
      "images"
    ],
    "impl": "recorder",
    "preset": {
      "mode": "photo"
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
      "webcam photo",
      "take photo",
      "camera",
      "selfie",
      "photo booth",
      "webcam test",
      "camera test"
    ],
    "isNew": false
  },
  {
    "id": "audio-speed",
    "name": "Change Audio Speed",
    "description": "Speed up or slow down audio (pitch follows, like a tape)",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-tools",
    "preset": {
      "op": "speed"
    },
    "accepts": [
      "audio",
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "audio-tempo",
      "audio-pitch"
    ],
    "keywords": [
      "audio speed",
      "speed up audio",
      "slow down audio",
      "playback speed",
      "nightcore",
      "slowed"
    ],
    "isNew": false
  },
  {
    "id": "audio-tempo",
    "name": "Change Tempo (Keep Pitch)",
    "description": "Faster or slower audio without the chipmunk effect",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-tools",
    "preset": {
      "op": "tempo"
    },
    "accepts": [
      "audio",
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "tempo",
      "time stretch",
      "slow down without pitch",
      "speed up podcast",
      "practice speed",
      "bpm change"
    ],
    "isNew": false
  },
  {
    "id": "audio-pitch",
    "name": "Pitch Shifter",
    "description": "Shift pitch up or down in semitones, keeping the length",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-tools",
    "preset": {
      "op": "pitch"
    },
    "accepts": [
      "audio",
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pitch shift",
      "change key",
      "transpose",
      "pitch changer",
      "semitones",
      "voice changer"
    ],
    "isNew": false
  },
  {
    "id": "reverse-audio",
    "name": "Reverse Audio",
    "description": "Play a recording backwards",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-tools",
    "preset": {
      "op": "reverse"
    },
    "accepts": [
      "audio",
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "reverse audio",
      "backwards",
      "reverse sound",
      "backmasking"
    ],
    "isNew": false
  },
  {
    "id": "normalize-audio",
    "name": "Normalize Audio",
    "description": "Raise the level so the loudest peak hits a target",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-tools",
    "preset": {
      "op": "normalize"
    },
    "accepts": [
      "audio",
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "normalize",
      "peak normalize",
      "louder",
      "level",
      "gain"
    ],
    "isNew": false
  },
  {
    "id": "remove-silence",
    "name": "Remove Silence",
    "description": "Cut long pauses and trim silent starts and ends",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-tools",
    "preset": {
      "op": "silence"
    },
    "accepts": [
      "audio",
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "remove silence",
      "trim silence",
      "cut pauses",
      "podcast",
      "dead air",
      "silence remover"
    ],
    "isNew": false
  },
  {
    "id": "stereo-to-mono",
    "name": "Stereo ↔ Mono",
    "description": "Mix stereo or multichannel audio down to mono",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-tools",
    "preset": {
      "op": "channels"
    },
    "accepts": [
      "audio",
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "stereo to mono",
      "mono to stereo",
      "swap channels",
      "left channel",
      "right channel",
      "split stereo"
    ],
    "isNew": false
  },
  {
    "id": "audio-converter",
    "name": "Audio to WAV Converter",
    "description": "Convert browser-supported audio to a 44.1 kHz, 16-bit WAV file",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-tools",
    "preset": {
      "op": "convert"
    },
    "accepts": [
      "audio",
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 40,
    "multiPriority": null,
    "hint": "Browsers can decode most formats but only encode WAV offline, so the output is always WAV.",
    "related": [],
    "keywords": [
      "mp3 to wav",
      "m4a to wav",
      "audio converter",
      "flac to wav",
      "ogg to wav",
      "sample rate",
      "resample",
      "bit depth",
      "convert audio"
    ],
    "isNew": false
  },
  {
    "id": "audio-joiner",
    "name": "Audio Joiner",
    "description": "Join recordings in selection order and set the gap between tracks",
    "category": "media",
    "alsoIn": [],
    "impl": "audio-joiner",
    "preset": null,
    "accepts": [
      "audio"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": 60,
    "hint": null,
    "related": [],
    "keywords": [
      "join audio",
      "merge audio",
      "combine mp3",
      "audio merger",
      "concatenate",
      "crossfade"
    ],
    "isNew": false
  },
  {
    "id": "tone-generator",
    "name": "Tone Generator",
    "description": "Sine, square, saw and triangle tones at any frequency",
    "category": "media",
    "alsoIn": [
      "utilities"
    ],
    "impl": "tone-generator",
    "preset": {
      "mode": "tone"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "noise-generator",
      "metronome",
      "frequency-sweep"
    ],
    "keywords": [
      "tone generator",
      "frequency generator",
      "sine wave",
      "test tone",
      "440 hz",
      "hearing test",
      "speaker test"
    ],
    "isNew": false
  },
  {
    "id": "noise-generator",
    "name": "White / Pink / Brown Noise",
    "description": "Noise for focus, sleep or acoustic testing",
    "category": "media",
    "alsoIn": [
      "utilities"
    ],
    "impl": "tone-generator",
    "preset": {
      "mode": "noise"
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
      "white noise",
      "pink noise",
      "brown noise",
      "noise generator",
      "focus sound",
      "sleep sound"
    ],
    "isNew": false
  },
  {
    "id": "frequency-sweep",
    "name": "Frequency Sweep",
    "description": "A tone gliding from low to high, test speakers and hearing",
    "category": "media",
    "alsoIn": [],
    "impl": "tone-generator",
    "preset": {
      "mode": "sweep"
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
      "sweep",
      "chirp",
      "frequency sweep",
      "speaker test",
      "20hz 20khz"
    ],
    "isNew": false
  },
  {
    "id": "binaural-beats",
    "name": "Binaural Beats",
    "description": "Slightly different tones in each ear (headphones)",
    "category": "media",
    "alsoIn": [],
    "impl": "tone-generator",
    "preset": {
      "mode": "binaural"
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
      "binaural beats",
      "binaural",
      "focus",
      "meditation"
    ],
    "isNew": false
  },
  {
    "id": "dtmf-generator",
    "name": "DTMF Tone Generator",
    "description": "Telephone keypad tones for any number",
    "category": "media",
    "alsoIn": [],
    "impl": "tone-generator",
    "preset": {
      "mode": "dtmf"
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
      "dtmf",
      "touch tone",
      "phone tones",
      "dial tone",
      "keypad"
    ],
    "isNew": false
  },
  {
    "id": "metronome",
    "name": "Metronome",
    "description": "Accurate clicks with accents, 30–260 BPM",
    "category": "media",
    "alsoIn": [
      "utilities"
    ],
    "impl": "tone-generator",
    "preset": {
      "mode": "metronome"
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
      "metronome",
      "bpm",
      "tempo",
      "click track",
      "beat",
      "music practice"
    ],
    "isNew": false
  },
  {
    "id": "video-rotate",
    "name": "Rotate / Flip Video",
    "description": "Turn a sideways video upright or mirror it",
    "category": "media",
    "alsoIn": [],
    "impl": "video-editor",
    "preset": {
      "focus": "rotate"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "rotate video",
      "flip video",
      "mirror video",
      "sideways video",
      "upside down video",
      "portrait video"
    ],
    "isNew": false
  },
  {
    "id": "video-speed",
    "name": "Change Video Speed",
    "description": "Speed up or slow down a video (audio pitch is kept)",
    "category": "media",
    "alsoIn": [],
    "impl": "video-editor",
    "preset": {
      "focus": "speed"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "video speed",
      "speed up video",
      "slow motion",
      "timelapse",
      "fast forward video"
    ],
    "isNew": false
  },
  {
    "id": "video-converter",
    "name": "Video Converter (WebM / MP4)",
    "description": "Re-encode a video to WebM or MP4, whatever this browser can encode",
    "category": "media",
    "alsoIn": [],
    "impl": "video-editor",
    "preset": {
      "focus": "convert"
    },
    "accepts": [
      "video"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Encoding uses MediaRecorder in real time. MP4 output needs a browser that records MP4 (recent Chrome, Edge and Safari).",
    "related": [],
    "keywords": [
      "video converter",
      "mov to mp4",
      "mp4 to webm",
      "webm to mp4",
      "convert video",
      "mkv to mp4"
    ],
    "isNew": false
  },
  {
    "id": "teleprompter",
    "name": "Creator Teleprompter (Mirror Mode)",
    "description": "Smooth WPM-controlled auto-scrolling script reader with fullscreen and horizontal mirror",
    "category": "media",
    "alsoIn": [
      "social",
      "text"
    ],
    "impl": "teleprompter",
    "preset": null,
    "accepts": [
      "text",
      "markdown"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 96,
    "multiPriority": null,
    "hint": "Works with optical beam-splitter teleprompter glass via Mirror Flip",
    "related": [
      "word-counter",
      "webcam-recorder"
    ],
    "keywords": [
      "teleprompter",
      "script",
      "scroll",
      "mirror",
      "video",
      "youtube",
      "speech"
    ],
    "isNew": true
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
