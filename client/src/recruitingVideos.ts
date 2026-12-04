// Recruiting videos (future-member Start Here) — each branch's current
// flagship recruiting video, embedded from the service's OWN YouTube
// channel or recruiting command. Researched and verified Dec 4, 2026
// against the services' official channels and press releases; the audit
// notes below record exactly what was verified so a future swap is a
// one-line change to `youtubeId` (plus title/date) in this file only.
//
//   Army        "Be All You Can Be - U.S. Army's new brand trailer"
//               The U.S. Army (@usarmy), Mar 6, 2023 — the brand-launch
//               film of the Army's current "Be All You Can Be" brand,
//               still the close of every current Army spot.
//   Marine Corps "U.S. Marine Corps Commercial: Anthem :72" —
//               Marine Corps Recruiting (OurMarines), the "Battles Won:
//               Anthem" spot, Mar 27, 2017 (Marines TV). Battles Won is
//               still MCRC's active recruiting brand in 2026.
//   Navy        "Never" — America's Navy (Navy Recruiting Command),
//               premiered Oct 13, 2022: the :60 flagship film of the
//               current "Forged by the Sea" campaign (NRC release,
//               carried by USNI News and HSToday with this video ID).
//   Air Force   "U.S. Air Force Commercial – Own the Sky" —
//               U.S. Air Force Recruiting (@USAirForceRecruiting),
//               May 2022 (AFRS's theater airpower spot, Edwards AFB;
//               AETC release). Still the marquee spot recruiting
//               channels circulate under the "Aim High" brand.
//   Space Force "Always Above Official Trailer" — U.S. Space Force,
//               2025. The trailer for the 12-minute film that is the
//               centerpiece of the Space Force's current cross-channel
//               recruitment campaign (film debuted May 2, 2025);
//               spaceforce.mil embeds this exact video in its own
//               article about the film.
//   Coast Guard NO VIDEO ID — stated plainly: the current
//               "Protect. Defend. Save." campaign (launched Mar 7,
//               2023) is deliberately digital/social-first — short spots
//               on the Go Coast Guard social channels, no national TV
//               spot — and GoCoastGuard.com's hero video is self-hosted,
//               not YouTube. No single current flagship recruiting video
//               on an official Coast Guard YouTube channel could be
//               verified, so none is substituted: the card links to
//               GoCoastGuard.com instead. Re-check when the campaign
//               changes.

export interface RecruitingVideo {
  /** Branch name, matching BRANCHES in data.ts. */
  branch: string;
  /** YouTube video ID, or null when no official flagship video could
   * be verified (see the Coast Guard note above). */
  youtubeId: string | null;
  /** Display title of the video (or of the campaign, when no video). */
  title: string;
  /** Official channel the video lives on. */
  channel: string;
  /** Publish date / campaign date, display form. */
  published: string;
  /** The recruiting campaign or brand the video belongs to. */
  campaign: string;
  /** Where "Watch" links go: the YouTube watch page, or the branch's
   * recruiting site when there is no verified video. */
  watchUrl: string;
  /** Plain-language caveat, printed on the card when present. */
  note?: string;
}

export const RECRUITING_VIDEOS: RecruitingVideo[] = [
  {
    branch: "Army",
    youtubeId: "Lwx-2R9swDg",
    title: "Be All You Can Be — the new brand trailer",
    channel: "The U.S. Army",
    published: "March 2023",
    campaign: "Be All You Can Be",
    watchUrl: "https://www.youtube.com/watch?v=Lwx-2R9swDg",
  },
  {
    branch: "Marine Corps",
    youtubeId: "8q5R8cNbYJQ",
    title: "Battles Won: Anthem",
    channel: "Marine Corps Recruiting",
    published: "March 2017",
    campaign: "Battles Won",
    watchUrl: "https://www.youtube.com/watch?v=8q5R8cNbYJQ",
  },
  {
    branch: "Navy",
    youtubeId: "z6KHvdjvWIU",
    title: "Never",
    channel: "America's Navy",
    published: "October 2022",
    campaign: "Forged by the Sea",
    watchUrl: "https://www.youtube.com/watch?v=z6KHvdjvWIU",
  },
  {
    branch: "Air Force",
    youtubeId: "LbNP0FUItjI",
    title: "Own the Sky",
    channel: "U.S. Air Force Recruiting",
    published: "May 2022",
    campaign: "Aim High",
    watchUrl: "https://www.youtube.com/watch?v=LbNP0FUItjI",
  },
  {
    branch: "Space Force",
    youtubeId: "YK2s3d5rk0E",
    title: "Always Above — Official Trailer",
    channel: "U.S. Space Force",
    published: "May 2025",
    campaign: "Always Above",
    watchUrl: "https://www.youtube.com/watch?v=YK2s3d5rk0E",
  },
  {
    branch: "Coast Guard",
    youtubeId: null,
    title: "Protect. Defend. Save.",
    channel: "Go Coast Guard",
    published: "Campaign launched March 2023",
    campaign: "Protect. Defend. Save.",
    watchUrl: "https://gocoastguard.com",
    note: "The Coast Guard runs its current recruiting campaign as short videos across its own site and social channels rather than one flagship YouTube film, so there is no single official video to embed here — GoCoastGuard.com carries the campaign's own video.",
  },
];

export function recruitingVideoFor(branch: string): RecruitingVideo | null {
  return RECRUITING_VIDEOS.find((v) => v.branch === branch) ?? null;
}
