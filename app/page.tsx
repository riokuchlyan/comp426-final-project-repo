"use client";

import Link from "next/link";
import { ArrowUpRight, Plus, Sparkles } from "lucide-react";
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
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="tiny-star">✳</span> SMALL CLIPS. BIG REACTIONS.
          </span>
          <h1>
            For the <span>bit.</span>
          </h1>
          <p>
            The right sound at the absolutely wrong time.
            <br className="desktop-tip" /> Build a meme soundboard. Become
            everyone&apos;s problem.
          </p>
          <Link href="/signup" className="text-link">
            Make your own board <ArrowUpRight size={19} />
          </Link>
        </div>
        <div className="hero-sticker" aria-hidden="true">
          <span>100%</span>
          <strong>unnecessary.</strong>
          <span className="sticker-small">that&apos;s the point.</span>
          <Sparkles size={27} />
        </div>
      </section>
      <div className="section-heading">
        <div>
          <div className="flex items-center gap-3">
            <h2>The usual suspects</h2>
            <span className="tag">PLAYGROUND</span>
          </div>
          <p className="muted">
            A few classics to get you started. Go on, press something.
          </p>
        </div>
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
      <div className="playground-note">
        <span>✳</span>
        <p>
          This is your playground. Changes last until you leave or refresh.{" "}
          <Link href="/signup">Create an account</Link> to save your own boards.
        </p>
      </div>
      <section className="how-it-works">
        <div>
          <span className="step-number">01</span>
          <h3>Bring the sound.</h3>
          <p>
            Inside joke? Perfect reaction? Upload your own short audio clips.
          </p>
        </div>
        <div>
          <span className="step-number">02</span>
          <h3>Make it a board.</h3>
          <p>
            Pick your colors, add an emoji, and give every sound a shortcut.
          </p>
        </div>
        <div>
          <span className="step-number">03</span>
          <h3>Commit to the bit.</h3>
          <p>
            Play it for the room or send your friends a link. Timing is on you.
          </p>
        </div>
      </section>
      {uploading && (
        <Modal title="Add to the chaos" onClose={() => setUploading(false)}>
          <UploadSound
            onLocalUpload={addLocalSound}
            onComplete={() => setUploading(false)}
          />
        </Modal>
      )}
    </>
  );
}
