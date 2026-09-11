# Source artwork

Masters, kept out of the deployable root so they are never shipped to a browser.

| File | Original | Notes |
|---|---|---|
| `wordmark-master.png` | 21008x8317, 1.8 MB | was `SOFTGURL_logo.png` at the web root |
| `monogram-master.png` | 5370x5175, 784 KB | was `favicon.ico` — a PNG with an `.ico` extension |

Everything in `/assets` and the root `favicon.ico` is derived from these with `sips`.
Regenerate with:

    sips -Z 640 source/wordmark-master.png --out assets/logo.png
    sips -p 5370 5370 source/monogram-master.png --out /tmp/sq.png
    for s in 16 32 48 180 192 512; do sips -Z $s /tmp/sq.png --out assets/icon-$s.png; done
