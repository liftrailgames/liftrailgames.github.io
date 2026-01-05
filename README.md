# Liftrail Games

Edit the game copy and the two store links in `index.html`. Each store has an
`href` for the URL and an image `src` for the icon. The current links search
for Cat Mecha. Replace them with direct store pages when available. Use a
black icon on a transparent background for the white hover effect.

## Slideshow

Put media directly in `CatMecha-Slideshow/`. Use numeric prefixes for the
display order, for example `0.png`, `1.mp4`, `2.gif`, `10.webp`. Use 16:9
for a full frame. Other aspect ratios fit without cropping. MP4 (H.264)
is a good choice for broad browser support. Videos start muted.

GitHub Pages processes `slides.json` with Jekyll on each build. Keep the
front matter and Jekyll enabled. No manual index or API token is needed.
The gallery also reads local directory listings. Run `python -m http.server`
in this folder and open http://localhost:8000 to preview folder changes.
Opening the HTML directly uses the original sample list because browsers
cannot enumerate local files.

## Assets

The splash, logos and gameplay media are from Liftrail Games. The two
store icons come from Simple Icons. Patrick Hand and Chakra Petch are
served locally with their licenses under `resources/`.
