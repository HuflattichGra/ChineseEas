import "dotenv/config";
import * as speechsdk from "microsoft-cognitiveservices-speech-sdk";

const speechConfig = speechsdk.SpeechConfig.fromSubscription(
  process.env.SPEECH_KEY,
  process.env.SPEECH_REGION
);

speechConfig.speechSynthesisVoiceName = process.env.SPEECH_VOICE || "zh-CN-XiaoxiaoNeural";
speechConfig.speechSynthesisOutputFormat =
  speechsdk.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;

const audioConfig = speechsdk.AudioConfig.fromAudioFileOutput("test.mp3");
const synthesizer = new speechsdk.SpeechSynthesizer(speechConfig, audioConfig);

synthesizer.speakTextAsync(
  "你好，小马。",
  (result) => {
    console.log("Synthesis finished:", result.reason);
    synthesizer.close();
  },
  (error) => {
    console.error("Synthesis failed:", error);
    synthesizer.close();
  }
);