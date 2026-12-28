# Repday

Repday is an installable push-up tracker. After initial setup, the tracker works offline. Workout data stays in the browser or installed web app. Keep a separate backup in Files because clearing site data can remove both local copies.

## Install on an iPhone

1. If moving from another installation, open that copy first and choose **Backup & restore → Save backup**. Save the JSON file in Files.
2. Open the published site in Safari and let it forward to the app under `dist/`.
3. Tap **Share → Add to Home Screen**. Enable **Open as Web App** if shown.
4. Launch Repday from its new icon while connected. Wait for **Ready offline** at the bottom.
5. In that installed copy, use **Backup & restore → Restore file** before logging new sets. Restoring replaces the current log. Verify your history before removing your old installation.
6. To test offline use, turn on airplane mode with Wi-Fi off, close Repday and reopen it from the icon.

## GitHub Pages

In Settings → Pages choose **Deploy from a branch**, **main**, **/ (root)**. GitHub Free requires a public repository. The root page forwards to the installable app in `dist/`. The installed app starts directly in that directory, including offline. Keep personal backups and secrets out of the repository.

## Development

Serve the repository over localhost, for example with `python3 -m http.server 8000`. Open http://localhost:8000/ and follow the redirect. No build step is required.

When changing cached files, update the release number in `dist/sw.js` and include new assets in its file list. Push to main to deploy once Pages is enabled. Reopen online and close all Repday windows to let a waiting service worker activate.
