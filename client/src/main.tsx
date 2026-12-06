import { spaceQueryClient } from "@hatch/space-sdk/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { CreatorPortal } from "./CreatorPortal";
import { BootBoundary } from "./BootBoundary";
import { OfflineProvider } from "./offline";
import battleBookIcon from "./assets/battle-book-icon.webp";
import "./theme.css";

// The approved Battle Book emblem is the app icon: point the favicon
// link (an empty data: placeholder in index.html) at the bundled asset.
const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
if (favicon) {
  favicon.type = "image/webp";
  favicon.href = battleBookIcon;
}

const rootEl = document.querySelector<HTMLElement>("[data-generated-space-root]");
if (!rootEl) {
  throw new Error("missing generated space root element");
}

// The Creator Portal is a separate surface in the same deployment:
// it renders INSTEAD of the member app when the URL path carries
// /creator or the hash route is #/creator (the discreet Creator link
// in the sign-in gate footer points here). It has its own code gate
// and session; the member app never renders inside it.
const isCreatorRoute =
  window.location.pathname.includes("/creator") || window.location.hash.startsWith("#/creator");

// If you edit this file: keep `<QueryClientProvider client={spaceQueryClient}>`
// wrapping the app (every space shares the SDK's QueryClient), and keep
// BOTH the `hatch-space-root` class AND the `data-hatch-space-root`
// attribute on the outer div. The SDK styles select on
// `.hatch-space-root[data-hatch-space-root]` to apply mobile safe-area
// insets (notches, gesture bars, etc.), correct viewport sizing, and the
// hosting header/chrome offsets — dropping either breaks layout silently.
createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={spaceQueryClient}>
      <div className="hatch-space-root" data-hatch-space-root>
        <BootBoundary>
          <OfflineProvider>{isCreatorRoute ? <CreatorPortal /> : <App />}</OfflineProvider>
        </BootBoundary>
      </div>
    </QueryClientProvider>
  </StrictMode>,
);
