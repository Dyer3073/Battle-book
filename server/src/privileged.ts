// Privileged host functions for Battle Book. Action code runs in a
// portable bundle with no host access (no process env, no filesystem);
// anything that needs the deployment host lives here, behind the
// contracts below, and actions reach it only through
// ctx.executePrivileged with the contract declared on the action.

import { definePrivilegedContracts, definePrivilegedHandlers, z } from "@hatch/space-sdk";
import { readFile } from "node:fs/promises";

export const Privileged = definePrivilegedContracts({
  readCreatorSetupKey: {
    request: z.object({ spaceDir: z.string() }),
    response: z.object({ key: z.string() }),
  },
});

export const PrivilegedHandlers = definePrivilegedHandlers(Privileged, {
  // The one-time Creator Portal bootstrap key, read from the deployment
  // environment (CREATOR_SETUP_KEY env var, or a creator-setup-key.txt
  // file in the space directory). Operator-side only: the key is
  // generated outside the client, never enters the bundle, and setup
  // refuses without it. Returns "" when neither source exists.
  readCreatorSetupKey: async ({ spaceDir }) => {
    const fromEnv = process.env.CREATOR_SETUP_KEY?.trim();
    if (fromEnv) return { key: fromEnv };
    try {
      const raw = await readFile(`${spaceDir}/creator-setup-key.txt`, "utf8");
      return { key: raw.trim() };
    } catch {
      return { key: "" };
    }
  },
});
