import * as cheerio from "cheerio";
import fs from "node:fs/promises";

const BASE_URL = "https://zh.wiktionary.org/wiki/";

function buildPageUrl(term) {
  return `${BASE_URL}${encodeURIComponent(term)}`;
}

function normalizeUrl(url) {
  if (!url) return null;
  if (url.startsWith("//")) return `https:${url}`;
  if (url.startsWith("/")) return `https://zh.wiktionary.org${url}`;
  return url;
}

function dedupeArray(arr) {
  return [...new Set(arr.filter(Boolean))];
}

function extractAudioSources($) {
  const mp3Sources = [];
  const oggSources = [];

  $("audio source").each((_, el) => {
    const src = normalizeUrl($(el).attr("src"));
    const type = ($(el).attr("type") || "").toLowerCase();

    if (!src) return;

    if (type.includes("mpeg") || src.endsWith(".mp3")) {
      mp3Sources.push(src);
      return;
    }

    if (type.includes("ogg") || src.endsWith(".ogg")) {
      oggSources.push(src);
    }
  });

  // 有些页面 audio 标签本身也带 src
  $("audio").each((_, el) => {
    const src = normalizeUrl($(el).attr("src"));
    if (!src) return;

    if (src.endsWith(".mp3")) {
      mp3Sources.push(src);
      return;
    }

    if (src.endsWith(".ogg")) {
      oggSources.push(src);
    }
  });

  return {
    mp3: dedupeArray(mp3Sources),
    ogg: dedupeArray(oggSources)
  };
}

function extractTitle($) {
  const title =
    $("#firstHeading").text().trim() ||
    $("title").text().replace(/\s*-\s*维基词典.*$/, "").trim();

  return title || null;
}

function pickBestAudio(audio) {
  if (audio.mp3.length > 0) return audio.mp3[0];
  if (audio.ogg.length > 0) return audio.ogg[0];
  return null;
}

async function scrapeOneTerm(term) {
  const pageUrl = buildPageUrl(term);

  const res = await fetch(pageUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; WiktionaryAudioScraper/1.0)"
    }
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${term}: ${res.status} ${res.statusText}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  const title = extractTitle($);
  const audio = extractAudioSources($);
  const bestAudioUrl = pickBestAudio(audio);

  return {
    term,
    title,
    pageUrl,
    audioUrl: bestAudioUrl,
    audioMp3: audio.mp3,
    audioOgg: audio.ogg
  };
}

async function scrapeTerms(terms) {
  const results = [];

  for (const rawTerm of terms) {
    const term = rawTerm.trim();
    if (!term) continue;

    try {
      const result = await scrapeOneTerm(term);
      results.push({
        ...result,
        success: true
      });
      console.log(`OK: ${term}`);
    } catch (error) {
      results.push({
        term,
        success: false,
        error: error.message
      });
      console.error(`ERROR: ${term} -> ${error.message}`);
    }
  }

  return results;
}

async function readTermsFromFile(filePath) {
  const content = await fs.readFile(filePath, "utf8");
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
Usage:
  node scrape-wiktionary-audio.mjs 你好 谢谢 晚安

Or:
  node scrape-wiktionary-audio.mjs --file terms.txt

Optional:
  node scrape-wiktionary-audio.mjs --file terms.txt --out results.json
`);
    process.exit(0);
  }

  let terms = [];
  let outFile = null;

  const fileIndex = args.indexOf("--file");
  const outIndex = args.indexOf("--out");

  if (fileIndex !== -1) {
    const filePath = args[fileIndex + 1];
    if (!filePath) {
      throw new Error("Missing file path after --file");
    }
    terms = await readTermsFromFile(filePath);
  } else {
    terms = args.filter((arg) => arg !== "--out" && !arg.endsWith(".json"));
  }

  if (outIndex !== -1) {
    outFile = args[outIndex + 1];
    if (!outFile) {
      throw new Error("Missing output path after --out");
    }
  }

  const results = await scrapeTerms(terms);
  const json = JSON.stringify(results, null, 2);

  if (outFile) {
    await fs.writeFile(outFile, json, "utf8");
    console.log(`Saved to ${outFile}`);
  } else {
    console.log(json);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});