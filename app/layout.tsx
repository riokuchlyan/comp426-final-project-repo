import type { Metadata } from "next";
import { TRPCProvider } from "@/utils/trpc/provider";
import { isConfigured } from "@/utils/supabase/clients/server";
import Header from "@/components/header";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "soundbite", template: "%s · SoundBite" },
  description:
    "Upload sounds, build a soundboard, and share your boards.",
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
        </TRPCProvider>
      </body>
    </html>
  );
}
