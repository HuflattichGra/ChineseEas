import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import * as speechsdk from "microsoft-cognitiveservices-speech-sdk";

const SPEECH_KEY = process.env.SPEECH_KEY;
const SPEECH_REGION = process.env.SPEECH_REGION;
const SPEECH_VOICE = process.env.SPEECH_VOICE || "zh-CN-XiaoxiaoNeural";
const SPEECH_RATE = process.env.SPEECH_RATE || "0%";

const INPUT_FILE = path.resolve("data/ttsitems.json");
const OUTPUT_DIR = path.resolve("public/audio/generated");
const OUTPUT_MANIFEST = path.resolve("data/tts-generated-manifest.json");

if (!SPEECH_KEY || !SPEECH_REGION) {
  console.error("Missing SPEECH_KEY or SPEECH_REGION in .env");
  process.exit(1);
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildSsml(text, voiceName, rate) {
  const safeText = escapeXml(text);
  return `
<speak version="1.0" xml:lang="zh-CN"
  xmlns="http://www.w3.org/2001/10/synthesis"
  xmlns:mstts="https://www.w3.org/2001/mstts">
  <voice name="${voiceName}">
    <prosody rate="${rate}">
      ${safeText}
    </prosody>
  </voice>
</speak>`.trim();
}

function createSpeechConfig() {
  const speechConfig = speechsdk.SpeechConfig.fromSubscription(
    SPEECH_KEY,
    SPEECH_REGION
  );

  speechConfig.speechSynthesisVoiceName = SPEECH_VOICE;
  speechConfig.speechSynthesisOutputFormat =
    speechsdk.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;

  return speechConfig;
}

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function readJson(filePath) {
  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw);
}

function synthesizeSsmlToFile({ ssml, outputPath, speechConfig }) {
  return new Promise((resolve, reject) => {
    const audioConfig = speechsdk.AudioConfig.fromAudioFileOutput(outputPath);
    const synthesizer = new speechsdk.SpeechSynthesizer(speechConfig, audioConfig);

    synthesizer.speakSsmlAsync(
      ssml,
      (result) => {
        synthesizer.close();

        if (result.reason === speechsdk.ResultReason.SynthesizingAudioCompleted) {
          resolve(result);
          return;
        }

        if (result.reason === speechsdk.ResultReason.Canceled) {
          const cancellation = speechsdk.CancellationDetails.fromResult(result);
          reject(
            new Error(
              `Synthesis canceled: ${cancellation.reason}; ${cancellation.errorDetails || "no details"}`
            )
          );
          return;
        }

        reject(new Error(`Unexpected result: ${result.reason}`));
      },
      (error) => {
        synthesizer.close();
        reject(new Error(String(error)));
      }
    );
  });
}

function safeId(id) {
  return String(id).replace(/[^a-zA-Z0-9-_]/g, "_");
}

function buildOutputPath(item) {
  return path.join(OUTPUT_DIR, `${safeId(item.id)}.mp3`);
}

function buildPublicAudioUrl(item) {
  return `/audio/generated/${safeId(item.id)}.mp3`;
}

async function main() {
  await ensureDir(OUTPUT_DIR);

  const items = await readJson(INPUT_FILE);
  const speechConfig = createSpeechConfig();
  const manifest = [];

  for (const item of items) {
    if (!item?.id || !item?.text) {
      console.warn("Skipping invalid item:", item);
      continue;
    }

    const outputPath = buildOutputPath(item);
    const ssml = buildSsml(item.text, SPEECH_VOICE, SPEECH_RATE);

    try {
      console.log(`Generating: ${item.id} -> ${item.text}`);
      await synthesizeSsmlToFile({
        ssml,
        outputPath,
        speechConfig
      });

      manifest.push({
        id: item.id,
        text: item.text,
        type: item.type || "unknown",
        audioUrl: buildPublicAudioUrl(item),
        voice: SPEECH_VOICE,
        rate: SPEECH_RATE,
        locale: "zh-CN",
        provider: "azure-speech"
      });
    } catch (error) {
      console.error(`Failed: ${item.id}`, error.message);
      manifest.push({
        id: item.id,
        text: item.text,
        type: item.type || "unknown",
        error: error.message
      });
    }
  }

  await fs.writeFile(OUTPUT_MANIFEST, JSON.stringify(manifest, null, 2), "utf8");
  console.log(`Done. Manifest saved to: ${OUTPUT_MANIFEST}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});