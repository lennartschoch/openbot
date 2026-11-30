import { pathToFileURL } from "node:url";

import { repoRootFromModule, run } from "./lib.mjs";

const CHECKS = [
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
