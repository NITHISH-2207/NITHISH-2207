import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { parseLeetCodeComment } from './data/leetcode-comment.mjs';

const CARDS_DIR = path.resolve('profile/cards');
const README_PATH = path.resolve('README.md');

async function main() {
  const errors = [];
  const warnings = [];

  const readme = await fs.readFile(README_PATH, 'utf8');

  const lcComment = parseLeetCodeComment(readme);
  if (!lcComment.valid) {
    errors.push(`LEETCODE_DATA comment invalid: ${lcComment.warning}`);
  }

  
  if (/\bSAMPLE\b/i.test(readme)) {
    errors.push('README.md contains the word SAMPLE');
  }

  const srcMatches = [...readme.matchAll(/(?:srcset|src)="(profile\/cards\/[^"]+)"/g)].map((m) => m[1]);
  const uniqueSrcs = [...new Set(srcMatches)];
  if (uniqueSrcs.length === 0) {
    errors.push('No SVG card references found in README.md');
  }

  for (const rel of uniqueSrcs) {
    const full = path.resolve(rel);
    try {
      await fs.access(full);
    } catch {
      errors.push(`Missing referenced SVG file: ${rel}`);
    }
  }

  const imgTags = [...readme.matchAll(/<img\s+[^>]*>/g)].map((m) => m[0]);
  for (const tag of imgTags) {
    const altMatch = tag.match(/alt="([^"]*)"/);
    if (!altMatch || !altMatch[1].trim()) {
      errors.push(`<img> missing meaningful alt text: ${tag}`);
    }
  }

  const svgFiles = (await fs.readdir(CARDS_DIR)).filter((f) => f.endsWith('.svg'));
  for (const file of svgFiles) {
    const full = path.join(CARDS_DIR, file);
    const content = await fs.readFile(full, 'utf8');

    if (/<script[\s>]/i.test(content)) {
      errors.push(`${file}: contains forbidden <script> tag`);
    }
    if (/<a[\s>]/i.test(content)) {
      errors.push(`${file}: contains forbidden <a> tag inside SVG`);
    }
    const withoutXmlns = content.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '');
    if (/https?:\/\//i.test(withoutXmlns)) {
      warnings.push(`${file}: contains http(s) string (check it is not an external resource)`);
    }
    if (!content.includes('prefers-reduced-motion')) {
      errors.push(`${file}: missing prefers-reduced-motion support`);
    }
    if (/\bSAMPLE\b/.test(content)) {
      errors.push(`${file}: contains SAMPLE marker`);
    }
    if (file.startsWith('header-') && /<text[\s>]/i.test(content)) {
      errors.push(`${file}: header must not contain <text> tags`);
    }

    // Check minimum font size >= 12px
    const fontSizes = [...content.matchAll(/font-size="([\d.]+)"/g)].map((m) => Number(m[1]));
    const tooSmall = fontSizes.filter((s) => s < 12);
    if (tooSmall.length > 0) {
      errors.push(`${file}: has font-size below 12px (${tooSmall.join(', ')})`);
    }

    try {
      const meta = await sharp(Buffer.from(content)).metadata();
      if (!meta.width || !meta.height) {
        errors.push(`${file}: Sharp returned invalid dimensions`);
      }
    } catch (e) {
      errors.push(`${file}: Sharp failed to parse SVG (${e.message})`);
    }
  }

  console.log(`Validated ${svgFiles.length} SVGs and ${uniqueSrcs.length} README references.`);
  if (warnings.length) {
    console.log('Warnings:', warnings);
  }
  if (errors.length) {
    console.error('Validation FAILED:', errors);
    process.exit(1);
  }
  console.log('All validation checks PASSED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
