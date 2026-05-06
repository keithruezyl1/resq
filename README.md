<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/e75f68f5-29df-4e01-932f-5e7d522e148b

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Run the app:
   `npm run dev`

## Gemini config

The app uses `gemini-2.5-flash-lite` for lightweight voice intake.

For local development, set `VITE_GEMINI_API_KEY` in `.env.local`.

For GitHub Pages, add a repository secret named `VITE_GEMINI_API_KEY`, then let the included GitHub Actions workflow deploy the app. Also restrict the key in Google Cloud to the deployed GitHub Pages URL.
