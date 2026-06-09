"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Copy, Check, Share2, QrCode, Film, Calendar, Clapperboard, Eye } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { useToastStore } from "@/stores/toast-store";
import { Button } from "@/shared/components/button";
import type { UserProfile, TopPick } from "@/shared/types";

type ShareScreenProps = {
  user: UserProfile;
  picks: TopPick[];
};

export function ShareScreen({ user, picks }: ShareScreenProps) {
  const pushToast = useToastStore((state) => state.pushToast);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(`${window.location.origin}/share/${user.id}`);
    }
  }, [user.id]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      pushToast({
        title: "Link copied",
        description: "Public sharing link copied to clipboard.",
        variant: "success",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      pushToast({
        title: "Copy failed",
        description: "Could not copy link automatically.",
        variant: "error",
      });
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${user.displayName}'s CineClub Top 5`,
          text: `Explore the 5 films that define ${user.displayName} on CineClub.`,
          url: shareUrl,
        });
      } catch (err) {
        // Ignored
      }
    } else {
      handleCopy();
    }
  };

  const formattedJoinDate = (() => {
    try {
      const date = new Date(user.joinedAt);
      return date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
    } catch {
      return null;
    }
  })();

  // Filter top 5 picks that actually have valid titles
  const validPicks = picks.filter((p) => p.title);

  return (
    <div className="relative min-h-screen w-full bg-[#0B0B0C] text-[#F5F5F7] font-sans selection:bg-[#7D8CA3]/30 overflow-x-hidden pb-16">
      
      {/* 1. Dynamic Background Color Wash (Ambient Blurs) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Film grain noise overlay simulation */}
        <div className="absolute inset-0 bg-[radial-gradient(transparent_50%,rgba(11,11,12,0.9)_100%)] opacity-85 mix-blend-multiply" />
        
        {/* Soft, floating lighting glows using valid pick posters as color sources */}
        {validPicks.slice(0, 3).map((pick, i) => (
          <div
            key={`blur-${pick.id}`}
            className="absolute rounded-full opacity-[0.14] blur-[120px] transition-all duration-[2000ms] animate-pulse"
            style={{
              width: i === 0 ? "550px" : i === 1 ? "420px" : "320px",
              height: i === 0 ? "550px" : i === 1 ? "420px" : "320px",
              left: i === 0 ? "-10%" : i === 1 ? "60%" : "25%",
              top: i === 0 ? "-5%" : i === 1 ? "20%" : "60%",
              backgroundColor: i === 0 ? "#7D8CA3" : i === 1 ? "#534b5c" : "#2f384a",
              animationDelay: `${i * 1.5}s`,
            }}
          />
        ))}

        {/* Backdrop images blur - dynamic collage of their movie picks */}
        {validPicks.length > 0 && (
          <div className="absolute inset-0 opacity-[0.06] blur-[60px] scale-110 overflow-hidden">
            <div className="grid grid-cols-5 h-full w-full gap-4">
              {validPicks.map((pick) => (
                <div key={`bg-poster-${pick.id}`} className="relative h-full w-full">
                  {pick.title?.posterUrl && (
                    <Image
                      src={pick.title.posterUrl}
                      alt=""
                      fill
                      sizes="20vw"
                      className="object-cover"
                      priority
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Top Minimal Action Bar */}
      <header className="relative z-10 mx-auto max-w-5xl px-6 pt-6 flex items-center justify-between">
        <Link href="/" className="group flex items-center gap-2">
          <span className="font-display text-lg font-bold tracking-[-0.03em] bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
            CineClub
          </span>
          <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-widest text-[#7D8CA3]">
            Curator
          </span>
        </Link>

        {/* Share buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center justify-center h-10 px-4 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white transition-all duration-200"
          >
            {copied ? (
              <>
                <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Copy Link
              </>
            )}
          </button>
          
          <button
            onClick={handleNativeShare}
            className="flex items-center justify-center h-10 w-10 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-white/80 hover:bg-white/10 hover:text-white transition-all duration-200"
            title="Share My CineClub"
          >
            <Share2 className="h-4 w-4" />
          </button>

          <button
            onClick={() => setShowQr(!showQr)}
            className="flex items-center justify-center h-10 w-10 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-white/80 hover:bg-white/10 hover:text-white transition-all duration-200"
            title="Show QR Code"
          >
            <QrCode className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* 3. Main content frame */}
      <main className="relative z-10 mx-auto max-w-4xl px-6 pt-12 sm:pt-20">
        
        {/* QR Overlay Modal inside AnimatePresence */}
        <AnimatePresence>
          {showQr && (
            <m.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/85 backdrop-blur-md"
              onClick={() => setShowQr(false)}
            >
              <m.div
                className="relative max-w-xs w-full bg-[#111113] border border-outline rounded-[28px] p-6 text-center shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-center mb-4">
                  <div className="relative overflow-hidden rounded-[18px] border border-white/5 bg-white p-3.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                        shareUrl
                      )}&color=0b0b0c&bgcolor=ffffff&qzone=1`}
                      alt="QR Code"
                      width={180}
                      height={180}
                      className="block"
                    />
                  </div>
                </div>
                <h3 className="font-display text-sm font-semibold text-white">Scan to view</h3>
                <p className="mt-1 text-xs text-onSurfaceVariant">@{user.username}&apos;s cinematic signature</p>
                <button
                  onClick={() => setShowQr(false)}
                  className="mt-6 w-full py-2.5 rounded-full bg-white text-black font-semibold text-xs hover:bg-[#F5F5F7]/90 transition"
                >
                  Close
                </button>
              </m.div>
            </m.div>
          )}
        </AnimatePresence>

        {/* Curator Profile Intro (Mobile-first Layout) */}
        <section className="flex flex-col items-center text-center space-y-6">
          <m.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center"
          >
            {/* Avatar with gradient glow */}
            <div className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-full p-[2px] bg-gradient-to-b from-white/20 to-white/0 shadow-xl">
              <div className="relative h-full w-full rounded-full overflow-hidden bg-surfaceContainerLow">
                {user.avatarUrl ? (
                  <Image
                    src={user.avatarUrl}
                    alt={user.displayName}
                    fill
                    sizes="(max-width: 640px) 80px, 96px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#1A1B1E] text-[#7D8CA3] text-xl font-bold">
                    {user.username.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            </div>

            {/* Display names */}
            <h2 className="mt-4 font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              {user.displayName}
            </h2>
            <p className="text-xs uppercase tracking-[0.24em] text-[#7D8CA3] mt-1">
              @{user.username}
            </p>

            {/* Premium Stats badges */}
            <div className="flex items-center gap-3 justify-center mt-4 text-[11px] font-medium text-white/70">
              <div className="flex items-center gap-1 bg-white/5 border border-white/5 rounded-full px-3 py-1">
                <Clapperboard className="h-3 w-3 text-[#7D8CA3]" />
                <span>{user.stats.watched} Watched</span>
              </div>
              {formattedJoinDate && (
                <div className="flex items-center gap-1 bg-white/5 border border-white/5 rounded-full px-3 py-1">
                  <Calendar className="h-3 w-3 text-[#7D8CA3]" />
                  <span>Joined {formattedJoinDate}</span>
                </div>
              )}
            </div>

            {/* Bio quote card style */}
            {user.bio && (
              <p className="mt-6 max-w-md text-sm leading-relaxed text-onSurfaceVariant italic font-light px-4">
                &ldquo;{user.bio}&rdquo;
              </p>
            )}
          </m.div>

          {/* Exhibition Main Title */}
          <m.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="pt-6 pb-2"
          >
            <span className="eyebrow block mb-2 text-[#7D8CA3]">Signature Showcase</span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-balance bg-gradient-to-b from-white via-white to-white/60 bg-clip-text text-transparent">
              The 5 Films That Define Me
            </h1>
          </m.div>
        </section>

        {/* 4. Film Curation Showcase */}
        <section className="mt-12 sm:mt-16">
          {validPicks.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-5">
              {validPicks.map((pick, index) => {
                const title = pick.title!;
                return (
                  <m.article
                    key={pick.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 + index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="group relative flex flex-col focus-within:ring-2 focus-within:ring-[#7D8CA3] rounded-[24px] overflow-hidden"
                  >
                    {/* Rank Badge overlay */}
                    <div className="absolute left-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/60 backdrop-blur-md text-xs font-semibold text-white">
                      {index + 1}
                    </div>

                    {/* Movie Card Container */}
                    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[20px] border border-white/10 bg-[#111113] shadow-ambient transition-all duration-500 group-hover:scale-[1.03] group-hover:border-white/20 group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
                      {title.posterUrl ? (
                        <Image
                          src={title.posterUrl}
                          alt={title.title}
                          fill
                          sizes="(max-width: 640px) 80vw, (max-width: 768px) 45vw, 18vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                          priority={index < 2}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#1C1C1F] text-center p-4">
                          <Film className="h-8 w-8 text-onSurfaceVariant/50" />
                        </div>
                      )}
                      
                      {/* Gradient film card shadow mask */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent opacity-85 group-hover:opacity-90 transition-opacity duration-300" />
                      
                      {/* Movie details layout in poster */}
                      <div className="absolute inset-x-4 bottom-4 flex flex-col justify-end text-left">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#7D8CA3]">
                          {title.year || "N/A"}
                        </span>
                        <h3 className="mt-1 font-display text-base font-bold leading-snug text-white line-clamp-2">
                          {title.title}
                        </h3>
                        
                        {/* Interactive metadata details */}
                        <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-white/60">
                          <span>{title.kind === "movie" ? "Movie" : "Series"}</span>
                          {title.rating && title.rating.community > 0 && (
                            <div className="flex items-center gap-0.5 text-amber-400 font-semibold">
                              <span>★</span>
                              <span>{title.rating.community.toFixed(1)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </m.article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[28px] border border-outline bg-surfaceContainerLow p-12 text-center">
              <Film className="mx-auto h-12 w-12 text-[#7D8CA3]/60 mb-4" />
              <h2 className="text-lg font-bold text-white">Exhibition is currently empty</h2>
              <p className="mt-2 text-sm text-onSurfaceVariant max-w-sm mx-auto">
                This member hasn&apos;t added any films to their Top 5 list yet.
              </p>
            </div>
          )}
        </section>

        {/* Favorite genres detail box */}
        {user.favoriteGenres && user.favoriteGenres.length > 0 && (
          <m.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-16 max-w-md mx-auto text-center space-y-3"
          >
            <span className="eyebrow text-xs text-[#7D8CA3]">Preferred Genres</span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {user.favoriteGenres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full bg-white/5 border border-white/5 px-4 py-1 text-xs text-white/90"
                >
                  {genre}
                </span>
              ))}
            </div>
          </m.section>
        )}
      </main>

      {/* 5. Minimal Branded Footer */}
      <footer className="relative z-10 mt-24 text-center border-t border-white/5 pt-8 max-w-4xl mx-auto px-6">
        <Link href="/" className="inline-flex flex-col items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity duration-300">
          <p className="text-[10px] uppercase tracking-[0.25em] text-white">
            Created on CineClub
          </p>
          <p className="text-[9px] text-[#7D8CA3] tracking-widest font-mono">
            BUILD YOUR MOVIE IDENTITY CARD
          </p>
        </Link>
      </footer>
    </div>
  );
}
