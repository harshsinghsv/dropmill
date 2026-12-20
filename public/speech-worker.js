import { pipeline, env } from "./local-engine/transformers.min.js";

env.allowLocalModels = true;
env.allowRemoteModels = false;
env.localModelPath = "/models/";
env.useBrowserCache = false;
env.backends.onnx.wasm.wasmPaths = self.location.origin + "/local-engine/";
env.backends.onnx.wasm.numThreads = 1;
let recognizer;
self.onmessage = async ({ data: { samples, language } }) => {
  try {
    if (!recognizer) {
      self.postMessage({ status: "Loading Whisper Tiny…" });
      recognizer = await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny", {
        device: "wasm",
        dtype: "q8",
        local_files_only: true,
      });
    }
    self.postMessage({ status: "Transcribing on this device…" });
    const result = await recognizer(samples, {
      ...(language ? { language } : {}),
      task: "transcribe",
      chunk_length_s: 28,
      stride_length_s: 4,
    });
    self.postMessage({ text: result.text.trim() });
  } catch (error) {
    self.postMessage({ error: error.message || String(error) });
  }
};
