// Run ONCE from the pixel-site root:   node patch-3d-focus.mjs
// Adds focusPart(partId) + a `ready` promise to both 3D experience files.
// Makes a .bak copy of each file first, and writes nothing unless every edit matches.
import fs from "node:fs";

const FILES = ["src/pixel3d/experience.js", "src/pixel3d-fold/experience.js"];

const FOCUS_CODE = `  // --- Deep-link / AI support: scroll to the opened-up state, then inspect one part ---
  let focusTimer = null;
  function focusPart(partId, progress) {
    if (!phone.parts[partId] || !PART_DETAILS[partId]) return false;
    const label = LABELS.find((l) => l.id === partId);
    const p = progress ?? (label ? Math.min(0.8, label.appear + 0.2) : 0.78);
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const y = Math.min(1, Math.max(0, p)) * max;
    window.clearTimeout(focusTimer);
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: "smooth" });
    focusTimer = window.setTimeout(() => {
      if (running) enterInspect(partId);
    }, 1300);
    return true;
  }

`;

const READY_CODE = `let resolveReady = null;
  const ready = new Promise((resolve) => {
    resolveReady = resolve;
  });
  `;

function countOf(text, needle) {
  return text.split(needle).length - 1;
}

const results = [];
for (const file of FILES) {
  if (!fs.existsSync(file)) {
    console.error(`NOT FOUND: ${file}  (run this from the pixel-site root)`);
    process.exit(1);
  }
  let text = fs.readFileSync(file, "utf8");
  if (text.includes("function focusPart(")) {
    console.log(`already patched: ${file}`);
    continue;
  }

  const edits = [
    ["const revealExperience = () => {", READY_CODE + "const revealExperience = () => {"],
    ['loader?.classList.add("done");', 'loader?.classList.add("done");\n    resolveReady?.();'],
    ["function destroy() {", FOCUS_CODE + "  function destroy() {\n    window.clearTimeout(focusTimer);"],
    [
      "return { destroy, setTheme: applySceneTheme };",
      "return { destroy, setTheme: applySceneTheme, focusPart, ready };",
    ],
  ];

  for (const [from, to] of edits) {
    const n = countOf(text, from);
    if (n !== 1) {
      console.error(`FAILED in ${file}: expected 1 match of  ${from}  but found ${n}. Nothing was changed.`);
      console.error("Send me the last 60 lines of that file and I will adjust the patch.");
      process.exit(1);
    }
    text = text.replace(from, () => to);
  }
  results.push([file, text]);
}

for (const [file, text] of results) {
  fs.copyFileSync(file, file + ".bak");
  fs.writeFileSync(file, text);
  console.log(`patched: ${file}  (backup: ${file}.bak)`);
}
console.log("Done.");
