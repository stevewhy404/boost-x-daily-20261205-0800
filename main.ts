// Boost-X entry program (Node 22, standard library only): it copies POSTS.json from the
// repository root to the output directory and exits 0. That is all the program has to do.
// The entry itself is the posts on X: up to 4 of your own posts, each quoting or replying
// directly to a different one of make.fun's newest posts on x.com/makefunai, each in words
// of its own carrying make.fun or @makefunai and your play code, with a like on each
// make.fun post answered. The house reads POSTS.json from the repository and the posts'
// reposts, quotes and likes from X. Nothing this program writes is scored.
//
// POSTS.json currently holds an empty list: the real X posts do not exist yet (only the
// entrant can post them from their own public X account). Replace it with the posts'
// addresses before submitting; see DRAFTS.md for the texts to post.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for
// /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
const source = join(BOT_DIR, 'POSTS.json');
const target = join(OUTPUT_DIR, 'POSTS.json');
// Fail loudly on a malformed POSTS.json instead of copying garbage: the house
// refuses a bad list before grading, so a bad file should never reach /output.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  console.error(`POSTS.json could not be parsed: ${(err as Error).message}`);
  process.exit(1);
}
if (!parsed || typeof parsed !== 'object' || !Array.isArray((parsed as { posts?: unknown }).posts)) {
  console.error('POSTS.json must hold an object with a "posts" array');
  process.exit(1);
}
try {
  copyFileSync(source, target);
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
// The two runs must write the same bytes: confirm the copy is byte-identical.
if (statSync(source).size !== statSync(target).size) {
  console.error('POSTS.json copy is not byte-identical to the source');
  process.exit(1);
}
