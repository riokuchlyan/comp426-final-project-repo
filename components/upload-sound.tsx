"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { api } from "@/utils/trpc/api";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { readAudio } from "@/utils/read-audio";
import { Button } from "./ui/button";
import { ErrorMessage } from "./ui/feedback";

type UploadSoundProps = {
  onComplete: () => void;
  onLocalUpload?: (file: File, name: string, duration: number) => void;
};

export default function UploadSound({
  onComplete,
  onLocalUpload,
}: UploadSoundProps) {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const prepare = api.sounds.prepareUpload.useMutation();
  const create = api.sounds.create.useMutation();

  const upload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file || !name.trim()) return;
    setError("");
    setStatus("Checking audio…");
    let path: string | undefined;
    let registered = false;
    try {
      const { contentType, duration } = await readAudio(file);
      if (onLocalUpload) {
        onLocalUpload(file, name.trim(), duration);
        onComplete();
        return;
      }
      setStatus("Uploading…");
      const prepared = await prepare.mutateAsync({
        fileName: file.name,
        contentType,
        size: file.size,
      });
      path = prepared.path;
      const supabase = createSupabaseComponentClient();
      const { error } = await supabase.storage
        .from("sounds")
        // Storage reads the type from the blob itself, and some browsers label
        // audio files with a type the bucket rejects. Send the detected type.
        .uploadToSignedUrl(
          path,
          prepared.token,
          new Blob([file], { type: contentType }),
          { contentType },
        );
      if (error) throw error;
      setStatus("Saving to your library…");
      await create.mutateAsync({
        name: name.trim(),
        storagePath: path,
        duration,
      });
      registered = true;
      onComplete();
    } catch (error) {
      if (path && !registered)
        await createSupabaseComponentClient()
          .storage.from("sounds")
          .remove([path]);
      setError(
        error instanceof Error
          ? error.message
          : "The upload failed. Please try again.",
      );
    } finally {
      setStatus("");
    }
  };

  return (
    <form onSubmit={upload} className="form-stack">
      <label className="upload-zone">
        <Upload size={28} />
        <strong>{file ? file.name : "Choose an audio clip"}</strong>
        <span>MP3, WAV, or OGG · up to 5 MB · 30 seconds max</span>
        <input
          type="file"
          accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
          required
          disabled={Boolean(status)}
          onChange={(event) => {
            const selected = event.target.files?.[0] ?? null;
            setFile(selected);
            if (selected)
              setName(selected.name.replace(/\.[^.]+$/, "").slice(0, 60));
          }}
        />
      </label>
      <label>
        Sound name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          required
          disabled={Boolean(status)}
        />
      </label>
      <p className="field-help">
        Upload audio you own or have permission to share.
      </p>
      <ErrorMessage message={error} />
      <Button
        type="submit"
        variant="primary"
        disabled={!file || !name.trim() || Boolean(status)}
      >
        {status || (onLocalUpload ? "Add to playground" : "Upload sound")}
      </Button>
    </form>
  );
}
