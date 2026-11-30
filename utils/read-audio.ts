import { detectAudioType } from "./audio-file";
import { maxFileSize } from "@/server/models/inputs";

export async function readAudio(file: File) {
  if (file.size > maxFileSize)
    throw new Error("Choose a file smaller than 5 MB.");
  const buffer = await file.arrayBuffer();
  const contentType = detectAudioType(new Uint8Array(buffer));
  if (!contentType) throw new Error("Choose an MP3, WAV, or OGG audio file.");
  const context = new AudioContext();
  try {
    const audio = await context.decodeAudioData(buffer).catch(() => {
      throw new Error(
        "That audio file is damaged or in an unsupported format.",
      );
    });
    if (audio.duration > 30)
      throw new Error("Keep your clip to 30 seconds or less.");
    if (audio.duration <= 0) throw new Error("This clip is empty.");
    return { contentType, duration: audio.duration };
  } finally {
    await context.close();
  }
}
