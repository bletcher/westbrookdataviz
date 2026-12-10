// See https://www.11ty.dev/docs/config/ for documentation.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, parse, posix } from "node:path";

const INPUT = "src";
const OUTPUT = "dist";

// Hashed assets all go under this prefix. The deploy prunes it with `--delete`
// and caches it forever, so it must only ever hold landing-site files.
const ASSETS = "_file";

// Inline local `@import url("...")` rules so the site ships one stylesheet.
function bundleCss(file) {
  return readFileSync(file, "utf8").replace(
    /^@import url\("(.+?)"\);$/gm,
    (_, path) => bundleCss(join(dirname(file), path))
  );
}

// {{ "data/events.webp" | asset }} copies src/data/events.webp into the build
// under a content-hashed name and returns its URL.
function asset(path) {
  const file = join(INPUT, path);
  const content = path.endsWith(".css") ? bundleCss(file) : readFileSync(file);
  const hash = createHash("sha256").update(content).digest("hex").slice(0, 8);
  const { dir, name, ext } = parse(path);
  const url = posix.join("/", ASSETS, dir, `${name}.${hash}${ext}`);
  const out = join(OUTPUT, url);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, content);
  return url;
}

export default function (eleventyConfig) {
  // Eleventy never empties its output folder, and the deploy uploads all of it.
  eleventyConfig.on("eleventy.before", ({ runMode }) => {
    if (runMode === "build") rmSync(OUTPUT, { recursive: true, force: true });
  });

  eleventyConfig.addFilter("asset", asset);

  // Files that need a stable URL: robots.txt, sitemap.xml, og-image.png, ...
  eleventyConfig.addPassthroughCopy({ static: "/" });

  eleventyConfig.addWatchTarget(`./${INPUT}/data/`);
  eleventyConfig.addWatchTarget(`./${INPUT}/js/`);

  return {
    dir: { input: INPUT, output: OUTPUT },
    templateFormats: ["njk"]
  };
}
