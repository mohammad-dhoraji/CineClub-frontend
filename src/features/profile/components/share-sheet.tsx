"use client";

import { useState, useEffect } from "react";
import { Copy, Check, Share2, ExternalLink, QrCode } from "lucide-react";
import { Sheet } from "@/shared/components/sheet";
import { Button } from "@/shared/components/button";
import { useToastStore } from "@/stores/toast-store";

type ShareSheetProps = {
  open: boolean;
  onClose: () => void;
  userId: string;
  username: string;
};

export function ShareSheet({ open, onClose, userId, username }: ShareSheetProps) {
  const pushToast = useToastStore((state) => state.pushToast);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(`${window.location.origin}/share/${userId}`);
    }
  }, [userId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      pushToast({
        title: "Link copied",
        description: "Your public CineClub share URL is copied to clipboard.",
        variant: "success",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      pushToast({
        title: "Copy failed",
        description: "Could not copy link. Please manually highlight and copy.",
        variant: "error",
      });
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${username}'s CineClub Top 5`,
          text: `Check out my film favorites and movie identity card on CineClub!`,
          url: shareUrl,
        });
      } catch (err) {
        // User cancelled or share failed, do nothing
      }
    } else {
      handleCopy();
    }
  };

  const canNativeShare = typeof navigator !== "undefined" && !!navigator.share;

  return (
    <Sheet open={open} onClose={onClose} title="Share My CineClub">
      <div className="space-y-6 pb-4">
        <div className="space-y-2 text-center sm:text-left">
          <p className="text-sm text-onSurfaceVariant">
            Share your curated movie identity with the world. Anyone with this link can view your CineClub Top 5, perfect for your Instagram bio or social profiles.
          </p>
        </div>

        {/* URL Display Area */}
        <div className="flex items-center gap-2 rounded-[20px] border border-outline bg-surfaceContainerLow p-3">
          <div className="min-w-0 flex-1 px-1">
            <p className="truncate text-xs font-mono text-onSurfaceVariant select-all">
              {shareUrl || "Generating link..."}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-10 w-10 shrink-0 p-0"
            onClick={handleCopy}
            title="Copy URL"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-400 animate-scale-up" />
            ) : (
              <Copy className="h-4 w-4 text-onSurfaceVariant" />
            )}
          </Button>
        </div>

        {/* Buttons Grid */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            type="button"
            variant="secondary"
            className="w-full flex items-center justify-center gap-2"
            onClick={handleNativeShare}
          >
            <Share2 className="h-4 w-4" />
            {canNativeShare ? "Share via Socials" : "Copy Share Link"}
          </Button>

          <Button
            type="button"
            variant="secondary"
            className="w-full flex items-center justify-center gap-2"
            onClick={() => setShowQr(!showQr)}
          >
            <QrCode className="h-4 w-4" />
            {showQr ? "Hide QR Code" : "Generate QR Code"}
          </Button>
        </div>

        {/* QR Code Container */}
        {showQr && shareUrl && (
          <div className="flex flex-col items-center justify-center rounded-[24px] border border-outline bg-surfaceContainerLow p-6 text-center animate-fade-in">
            <div className="relative overflow-hidden rounded-[16px] border border-white/5 bg-white p-3 shadow-ambient">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                  shareUrl
                )}&color=0b0b0c&bgcolor=ffffff&qzone=1`}
                alt="QR Code to share CineClub profile"
                width={180}
                height={180}
                className="block"
              />
            </div>
            <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-onSurfaceVariant">
              Scan to view my movie card
            </p>
          </div>
        )}

        {/* Preview Direct Link */}
        <div className="pt-2 flex justify-center">
          <a
            href={`/share/${userId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-medium text-accent hover:text-white transition-colors duration-200"
          >
            Preview Share Page
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </Sheet>
  );
}
