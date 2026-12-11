// Entry program for the make.fun bounty "Boost make.fun's newest posts on X"
// (boost-x-daily-20261211-2000).
//
// The entry itself is the list of X posts in POSTS.json at the repository
// root. This program validates that list and copies it, byte for byte in
// canonical form, to POSTS.json inside the output directory. It uses only
// the Node standard library and never touches the network, so two runs
// over the same input always write identical bytes and exit 0.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// A post address as X shows it: https://x.com/<handle>/status/<id>.
// twitter.com and the www./mobile. hosts are accepted spellings of the
// same address; a query string or fragment after the id is ignored.
const POST_URL =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)(?:[?#].*)?$/;

function fail(message: string): never {
  console.error(`POSTS.json: ${message}`);
  process.exit(1);
}

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail("not valid JSON");
}

if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
  fail('expected an object of the form {"posts": [...]}');
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('"posts" must be an array of post addresses');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`"posts" must name 1 to 4 posts, found ${posts.length}`);
}

const seenIds = new Set<string>();
let account: string | null = null;
const canonical: string[] = [];

for (const item of posts) {
  if (typeof item !== "string") {
    fail("every post address must be a string");
  }
  const match = POST_URL.exec(item.trim());
  if (match === null) {
    fail(`not an X post address: ${item}`);
  }
  const handle = match[1].toLowerCase();
  const id = match[2];
  if (handle === "makefunai") {
    fail("posts must be the entrant's own, never @makefunai's");
  }
  if (account === null) {
    account = handle;
  } else if (handle !== account) {
    fail(`all posts must come from one X account, found @${account} and @${handle}`);
  }
  if (seenIds.has(id)) {
    fail(`post ${id} is named twice`);
  }
  seenIds.add(id);
  canonical.push(`https://x.com/${match[1]}/status/${id}`);
}

mkdirSync(outputDir, { recursive: true });
const out = JSON.stringify({ posts: canonical }, null, 2) + "\n";
const outPath = join(outputDir, "POSTS.json");
writeFileSync(outPath, out);

// Read the copy back: the bytes on disk must be exactly the canonical
// list, so a truncated or reordered write fails loudly instead of
// handing the house a different entry than the one that was validated.
const readBack = readFileSync(outPath, "utf8");
if (readBack !== out) {
  fail("output POSTS.json does not match the validated list");
}
console.log(`wrote ${canonical.length} post(s) from @${account} to ${outPath}`);
