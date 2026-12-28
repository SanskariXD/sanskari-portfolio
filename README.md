# Anjan Shetty — Design Portfolio

Opening sequence and About introduction. Open `dist/index.html` directly in a browser. All artwork and fonts are local. No build, network, camera or device motion permissions are needed.

The animated cover uses individual exports from Anjan's Figma cover (frame 1:4612). The counter represents the introduction timeline. On a slow load, progress waits at 94% for images and fonts, with a timeout. Press Escape or select Skip intro to continue. Reduced motion shows the finished cover with an About me link. Select Replay intro or View cover from About to return.

- `dist/style.css` positions the figures and ornaments relative to the original 1920 × 1080 canvas, with a portrait layout for phones.
- `dist/intro.js` manages progress, the pen and cube reveal, and the upward transition.
- Artwork and portrait from the portfolio owner’s Figma file. Font licenses are in `dist/fonts`.
