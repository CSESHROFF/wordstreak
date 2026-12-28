# Word Streak: how to put it online (free)

## 1. GitHub Pages (the app)
1. Create a github.com account and a new **public** repository named `wordstreak`.
2. Upload index.html, sw.js, manifest.json, icon.png, keys.html.
3. Settings > Pages > Deploy from a branch > main > / (root) > Save.
4. Your app: https://YOURNAME.github.io/wordstreak/

## 2. Make notification keys
Open https://YOURNAME.github.io/wordstreak/keys.html once. Copy both keys. Keep the private key secret.

## 3. Cloudflare (login, saved words, reminders)
1. Create a free account at dash.cloudflare.com.
2. Workers & Pages > Create > Hello World Worker > Deploy. Then Edit code, paste all of worker.js, Deploy.
3. Storage & Databases > KV > create a namespace `wordstreak`.
4. Your Worker > Bindings > Add > KV namespace. Variable name: `DB`.
5. Your Worker > Settings > Variables and Secrets. Add:
   - APP_PASSWORD (Secret): a long password you choose, English letters and numbers
   - VAPID_PRIVATE (Secret): from step 2
   - VAPID_PUBLIC (Text): from step 2
   - VAPID_SUBJECT (Text): mailto:your@email.com
6. Settings > Trigger events > Cron: `30 14 * * *` (8:00 PM India time).

## 4. Connect them
On GitHub, edit index.html: replace PASTE_YOUR_WORKER_URL with your Worker address
(like https://wordstreak.yourname.workers.dev, no slash at the end). Commit and wait a few minutes.

## 5. Install on iPhone (iOS 16.4 or newer)
Open your app link in Safari > Share > Add to Home Screen. Open it from the icon, log in,
tap **Turn on daily reminder**, then **Send test reminder**.

Android: open in Chrome > menu > Add to Home screen.
