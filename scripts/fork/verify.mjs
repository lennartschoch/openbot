import { pathToFileURL } from "node:url";

import { repoRootFromModule, run } from "./lib.mjs";

const CHECKS = [
  // The identity check is fast and catches the mistake that shipped fork.43-fork.47:
  // a sync merge that resolves apps/mobile/app.json to upstream's side.
  ["node", ["scripts/fork/verify-fork-identity.mjs"]],
  ["bun", ["scripts/push-notification-ntfy-e2e.ts"]],
  ["bun", ["scripts/fork/push-notification-mobile-e2e.mjs"]],
  ["bun", ["scripts/team-api-legacy-clients-e2e.ts"]],
];

export function verifyFork(root) {
  for (const [command, args] of CHECKS) {
    run(command, args, { cwd: root });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  verifyFork(repoRootFromModule(import.meta.url));
}
