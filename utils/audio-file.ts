export function detectAudioType(
  bytes: Uint8Array,
): "audio/mpeg" | "audio/wav" | "audio/ogg" | null {
  const text = (start: number, end: number) =>
    String.fromCharCode(...bytes.slice(start, end));
  if (bytes.length < 12) return null;
  if (text(0, 4) === "RIFF" && text(8, 12) === "WAVE") return "audio/wav";
  if (text(0, 4) === "OggS") return "audio/ogg";
  if (text(0, 3) === "ID3" || (bytes[0] === 255 && (bytes[1] & 224) === 224))
    return "audio/mpeg";
  return null;
}

export function ownsStoragePath(userId: string, path: string) {
  return new RegExp(
    `^${userId}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(mp3|wav|ogg)$`,
  ).test(path);
}

export function canReadBoard(
  board: { ownerId: string; isPublic: boolean },
  userId?: string,
) {
  return board.isPublic || board.ownerId === userId;
}
