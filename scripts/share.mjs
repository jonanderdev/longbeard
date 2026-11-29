// Files more than one skill needs. Each skill folder installs on its own, so
// each gets a copy. Edit the source, then run npm run share.
import { cpSync, mkdirSync, realpathSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

// [source, targets]
export const shared = [
  ["rules/design-rules.md", ["design-check/references"]],
  ["skills/design/scripts/capture.mjs", ["design-identity/scripts", "design-wordmark/scripts", "design-check/scripts"]],
  ["skills/design/scripts/bundle.mjs", ["design-identity/scripts", "design-wordmark/scripts"]],
  ["skills/design/scripts/screen-contrast.mjs", ["design-identity/scripts", "design-check/scripts"]],
  ["skills/design/scripts/links.mjs", ["design-identity/scripts"]],
  ["skills/design/scripts/rules.mjs", ["design-check/scripts"]],
  ["skills/design/scripts/pictures.mjs", ["design-content/scripts"]],
  ["skills/design-identity/scripts/contrast.mjs", ["design-check/scripts"]],
  ["skills/design-identity/scripts/tokens.mjs", ["design-check/scripts"]],
];

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  for (const [source, targets] of shared) {
    const name = source.split("/").pop();
    for (const target of targets) {
      const to = `skills/${target}/${name}`;
      mkdirSync(dirname(to), { recursive: true });
      cpSync(source, to);
    }
  }
}
