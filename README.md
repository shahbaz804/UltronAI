# ULTRON AI — BROKEN BOSS

Mobile-friendly AI chat with a red-and-black interface, ElevenLabs text-to-speech, browser voice input, Vercel API routes, and Capacitor Android project support.

## 1. Requirements
- Node.js 20 or newer recommended
- A Google Gemini API key from Google AI Studio
- Optional ElevenLabs API key and voice ID
- For Android APK builds: Android Studio, Android SDK, and a Java version supported by the installed Android Gradle Plugin

## 2. Run locally
```bash
npm install
cp .env.example .env
# Add real keys to .env; never commit this file.
npm run dev
```
Vite does not execute Vercel serverless functions locally by itself. To test `/api/chat` and `/api/tts` locally, use the Vercel CLI (`npx vercel dev`) after setting environment variables.

## 3. Deploy to Vercel
1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Import this project into Vercel.
3. In Project Settings → Environment Variables, add `GEMINI_API_KEY` with your secret key. Optionally set `GEMINI_MODEL` to a model enabled for your account (default: `gemini-2.5-flash`).
4. For ElevenLabs voice, also add `ELEVENLABS_API_KEY` and optionally `ELEVENLABS_VOICE_ID`.
5. Deploy/redeploy. Keep keys only in Vercel environment settings, never in frontend code or Git.

The configured default voice ID is `FZkK3TvQ0pjyDmT8fzIW`; replace it with a voice ID available in your own ElevenLabs account if needed. Browser speech synthesis is used as a fallback if ElevenLabs is not configured or fails.

## 4. Android APK (Android 12+)
```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
In Android Studio, wait for Gradle sync, then choose **Build → Build Bundle(s) / APK(s) → Build APK(s)**. For a signed release, use **Build → Generate Signed Bundle / APK**. Repeat `npm run build` and `npx cap sync android` after web changes.

Android 12 is API level 31. Use an Android SDK/platform and Gradle setup compatible with your installed Capacitor 7 version; Capacitor 7 may require a newer Android SDK/Gradle/JDK than an Android 12 device itself. Build on a supported current toolchain, then test on the target Android 12 device.

## Privacy
This app does not implement camera or gallery selection and requests no camera or photo-library permissions. Browser voice input may request microphone permission when the user taps the microphone button. No app can guarantee device-wide privacy settings from website code.

## Important key security
The source archive provided for updating contained strings that looked like hard-coded provider API keys. They have been removed from the updated source. If those were real keys, revoke/rotate them immediately in the provider dashboards; removing them from this ZIP does not invalidate exposed keys.

## Notes
- No build can guarantee “all errors fixed” on every machine. Run the build and deploy steps above and review any environment-specific errors.
- Vercel-hosted API routes require a deployed Vercel environment (or `vercel dev`) and valid environment variables. This version uses Google Gemini API for chat, not OpenAI. Gemini free-tier access has model-specific limits and may change; check the official [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing).
