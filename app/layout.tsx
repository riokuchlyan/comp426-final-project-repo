import type { Metadata } from "next";
import { TRPCProvider } from "@/utils/trpc/provider";
import { isConfigured } from "@/utils/supabase/clients/server";
import Header from "@/components/header";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "SoundBite — For the bit.", template: "%s · SoundBite" },
  description:
    "Your reactions, on repeat. Upload sounds, build a meme soundboard, and share it with your friends.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <TRPCProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Header configured={isConfigured()} />
          <main id="main" className="page-container">
            {children}
          </main>
          <footer className="site-footer">
            <span>
              soundbite. <span className="muted">Made for the bit.</span>
            </span>
            <span className="muted">Keep it short. Make it funny.</span>
          </footer>
        </TRPCProvider>
      </body>
    </html>
  );
}
