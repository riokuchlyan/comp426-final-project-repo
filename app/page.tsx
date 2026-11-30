"use client";

import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { demoPads } from "@/data/demo";
import Soundboard from "@/components/soundboard";
import UploadSound from "@/components/upload-sound";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { SoundPad } from "@/server/models/types";

export default function HomePage() {
  const [pads, setPads] = useState(demoPads);
  const [uploading, setUploading] = useState(false);
  const objectUrls = useRef<string[]>([]);
  useEffect(() => {
    const urls = objectUrls.current;
    return () => urls.forEach(URL.revokeObjectURL);
  }, []);

  const addLocalSound = (file: File, name: string, duration: number) => {
    const url = URL.createObjectURL(file);
    objectUrls.current.push(url);
    setPads((current) => [
      ...current,
      {
        soundId: crypto.randomUUID(),
        label: name.slice(0, 30),
        emoji: "🔊",
        color: "lavender",
        shortcut: null,
        duration,
        volume: 1,
        position: current.length,
        url,
      },
    ]);
  };

  const updatePad = async (pad: SoundPad) => {
    if (
      pad.shortcut &&
      pads.some(
        (other) =>
          other.soundId !== pad.soundId && other.shortcut === pad.shortcut,
      )
    )
      throw new Error("That shortcut is already assigned.");
    setPads((current) =>
      current.map((other) => (other.soundId === pad.soundId ? pad : other)),
    );
  };

  return (
    <>
      <section className="hero">
        <h1>
          sound<span>bite</span>
        </h1>
        <Link href="/signup" className="text-link">
          Make your own board <ArrowUpRight size={19} />
        </Link>
      </section>
      <div className="section-heading">
        <h2>Playground</h2>
        <Button onClick={() => setUploading(true)} disabled={pads.length >= 32}>
          <Plus size={17} />
          Add a sound
        </Button>
      </div>
      <Soundboard
        pads={pads}
        onUpdate={updatePad}
        onRemove={(pad) =>
          setPads((current) =>
            current.filter((other) => other.soundId !== pad.soundId),
          )
        }
      />
      <p className="playground-note">
        <Link href="/signup">Create an account</Link> to save your own boards.
      </p>
      {uploading && (
        <Modal title="Add a sound" onClose={() => setUploading(false)}>
          <UploadSound
            onLocalUpload={addLocalSound}
            onComplete={() => setUploading(false)}
          />
        </Modal>
      )}
    </>
  );
}
