// RecruitingVideo — the future-member Start Here card that carries the
// visitor's own branch's flagship recruiting video (data and sourcing:
// recruitingVideos.ts). Click-to-play facade: nothing loads from
// YouTube until the visitor taps, so the page stays fast and the app
// shell never depends on the network. Offline (this app's normal
// state), the media area renders as a tidy placeholder — branch,
// title, and "needs a connection" — and tapping it hands the video to
// the device's browser via the watch URL instead of swapping in an
// iframe that cannot load. A branch with no verified flagship video
// (the Coast Guard — see the data file) gets the placeholder plus a
// link to its recruiting site; no unofficial video is ever embedded.

import { useState, useSyncExternalStore } from "react";
import { isConnectionUp, subscribeConnectivity } from "./offlineCore";
import { recruitingVideoFor } from "./recruitingVideos";

export function RecruitingVideoCard({ branch }: { branch: string }) {
  const video = recruitingVideoFor(branch);
  const online = useSyncExternalStore(subscribeConnectivity, isConnectionUp, () => true);
  const [playing, setPlaying] = useState(false);
  const [thumbOk, setThumbOk] = useState(true);

  if (!video) return null;

  const embedSrc = video.youtubeId
    ? `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`
    : null;

  const openFacade = () => {
    if (online) {
      setPlaying(true);
    } else if (typeof window !== "undefined") {
      window.open(video.watchUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section
      aria-label={`${video.branch} recruiting video`}
      className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5"
    >
      <p className="font-display text-sm font-bold tracking-widest text-[var(--dim)]">
        FROM THE {video.branch.toUpperCase()} — ITS CURRENT RECRUITING FILM
      </p>

      <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-[var(--radius)] bg-[var(--surface2)]">
        {embedSrc && playing && online ? (
          <iframe
            src={embedSrc}
            title={`${video.branch} recruiting video: ${video.title}`}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : video.youtubeId ? (
          <button
            type="button"
            onClick={openFacade}
            aria-label={
              online
                ? `Play the ${video.branch} recruiting video: ${video.title}`
                : `Open the ${video.branch} recruiting video on YouTube — needs a connection`
            }
            className="absolute inset-0 block h-full w-full text-left"
          >
            {thumbOk && (
              <img
                src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                onError={() => setThumbOk(false)}
              />
            )}
            <span className="absolute inset-0 bg-black/35" />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-text)] shadow-lg">
                <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold text-white">
                {video.branch} — “{video.title}”
              </span>
              {online ? (
                <span className="text-sm font-semibold text-white/85">Tap to play</span>
              ) : (
                <span className="text-sm font-semibold text-white/85">
                  Recruiting video — needs a connection. Tap to open it on YouTube.
                </span>
              )}
            </span>
          </button>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
            <p className="font-display text-2xl font-bold text-[var(--text)]">{video.branch}</p>
            <p className="text-base font-semibold text-[var(--dim)]">“{video.title}”</p>
            <p className="max-w-md text-sm text-[var(--dim)]">
              The {video.branch}&apos;s recruiting video lives on its own site — tap below to watch it there.
            </p>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-base text-[var(--text)]">
          <strong>{video.title}</strong>
          <span className="text-[var(--dim)]">
            {" "}· {video.channel} · {video.published} · the “{video.campaign}” campaign
          </span>
        </p>
        <a
          href={video.watchUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={
            video.youtubeId
              ? `Watch ${video.title} on YouTube`
              : `Watch the ${video.branch} recruiting video at GoCoastGuard.com`
          }
          className="text-sm font-semibold text-[var(--accent-word)] underline"
        >
          {video.youtubeId ? "Watch on YouTube" : "Watch at GoCoastGuard.com"}
        </a>
      </div>
      {video.note && <p className="mt-2 text-sm text-[var(--dim)]">{video.note}</p>}
    </section>
  );
}
