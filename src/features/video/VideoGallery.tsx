"use client";

import React, { useState } from "react";
import { OFFICIAL_VIDEOS, VEHICLES } from "@/lib/data";
import { audioEngine } from "@/lib/audio-engine";
import { useAppAudio } from "@/context/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ExternalLink, Play } from "lucide-react";

export function VideoGallery() {
  const { turnOffBgm } = useAppAudio();
  const [loadedIds, setLoadedIds] = useState<Record<string, boolean>>({});

  const handlePlayVideo = (id: string) => {
    audioEngine.stopSiren();
    audioEngine.stopSpatialSiren();
    audioEngine.stopNarration();
    turnOffBgm();
    setLoadedIds((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-sky-soft border-2 border-line px-4 py-3.5 text-sm font-semibold text-ink-900 flex items-start gap-2.5">
        <span className="text-lg leading-snug" aria-hidden="true">
          🔒
        </span>
        <p className="leading-relaxed">
          Demi privasi dan hemat kuota, video baru dimuat dari domain resmi{" "}
          <code className="font-mono text-xs bg-surface px-1.5 py-0.5 rounded border border-line">
            youtube-nocookie.com
          </code>{" "}
          setelah kamu menekan tombol <strong>Putar</strong>.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {OFFICIAL_VIDEOS.map((vid) => {
          const isLoaded = Boolean(loadedIds[vid.id]);
          const iconSrc =
            vid.theme === "damkar" || vid.theme === "ambulans" || vid.theme === "polisi"
              ? VEHICLES[vid.theme].icon
              : "/assets/img/icon-polisi.svg";

          return (
            <Card key={vid.id} theme={vid.theme} className="video-card overflow-hidden flex flex-col">
              {/* Wadah 16:9 tetap agar CLS = 0 */}
              <div className="video-embed-box relative w-full aspect-video bg-navy overflow-hidden">
                {isLoaded ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${vid.id}?autoplay=1&rel=0&modestbranding=1`}
                    title={`${vid.title} — ${vid.channel}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="w-full h-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => handlePlayVideo(vid.id)}
                    aria-label={`Putar video resmi: ${vid.title}`}
                    data-theme={vid.theme}
                    className="video-facade group relative w-full h-full flex flex-col items-center justify-center gap-3 p-4 cursor-pointer bg-gradient-to-br from-navy via-[#183E77] to-[var(--t)] road-pattern-dark"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={iconSrc}
                      alt=""
                      width={120}
                      height={80}
                      className="w-28 h-auto opacity-85 group-hover:scale-105 transition-transform motion-reduce:group-hover:scale-100"
                    />
                    <span className="size-[4.25rem] absolute inset-0 m-auto rounded-full bg-sun text-ink-900 grid place-items-center shadow-[0_5px_0_var(--color-sun-edge)] group-hover:scale-105 transition-transform motion-reduce:group-hover:scale-100">
                      <Play className="size-8 fill-current ml-1" aria-hidden="true" />
                    </span>
                    <span className="absolute bottom-2.5 inset-x-3 text-xs font-extrabold text-white/95 bg-navy/75 rounded-full py-1 px-3 truncate">
                      Klik untuk memutar video resmi
                    </span>
                  </button>
                )}
              </div>

              <div className="p-5 flex flex-col gap-3 flex-1">
                <Badge variant="theme" theme={vid.theme} className="self-start text-xs">
                  🏛️ {vid.channel}
                </Badge>
                <h2 className="font-display text-lg font-bold text-ink-900 leading-snug line-clamp-2">
                  {vid.title}
                </h2>
                <p className="text-sm font-medium text-ink-700 leading-relaxed flex-1">
                  {vid.summary}
                </p>
                <div className="rounded-xl bg-sun-soft border border-sun/60 px-3.5 py-2.5 text-sm font-bold text-ink-900">
                  💡 <strong>Poin Belajar:</strong> {vid.takeaway}
                </div>
                <a
                  href={vid.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-link hover:underline pt-1"
                >
                  <span>Tonton di YouTube</span>
                  <ExternalLink className="size-4" aria-hidden="true" />
                  <span className="sr-only">(membuka tab baru)</span>
                </a>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
