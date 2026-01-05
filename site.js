const folder = "CatMecha-Slideshow/";
const gallery = document.querySelector(".gallery");
const screenArea = gallery.querySelector(".screen");
const buttons = gallery.querySelectorAll("[data-step]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let suppressClickUntil = 0;
const preview = document.querySelector("dialog");
const home = gallery.parentElement;
const placeholder = document.createElement("div");

function setPreview(open) {
  // Keep the original media element so opening a clip doesn't restart it.
  const destination = open ? preview : home;
  const video = screenArea.querySelector("video");
  const playing = video && !video.paused;
  if (open) {
    // Reserve the thumbnail's space to keep the page at the same scroll position.
    placeholder.style.height = gallery.offsetHeight + "px";
    gallery.before(placeholder);
  } else {
    placeholder.remove();
  }
  if (destination.moveBefore) destination.moveBefore(gallery, null);
  else destination.append(gallery);

  if (video) {
    video.controls = open;
    if (playing && video.paused) video.play().catch(() => {});
  }

  if (open) {
    screenArea.removeAttribute("role");
    screenArea.removeAttribute("tabindex");
    screenArea.removeAttribute("aria-label");
    preview.showModal();
  } else {
    preview.close();
    screenArea.setAttribute("role", "button");
    screenArea.setAttribute("aria-label", "Enlarge gameplay preview");
    screenArea.tabIndex = 0;
    screenArea.focus({ preventScroll: true });
  }
}

screenArea.addEventListener("click", () => {
  if (!preview.open && performance.now() > suppressClickUntil) setPreview(true);
});
screenArea.addEventListener("keydown", event => {
  if (!preview.open && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    setPreview(true);
  }
});
preview.addEventListener("cancel", event => {
  event.preventDefault();
  setPreview(false);
});
preview.addEventListener("click", event => {
  if (!event.target.closest("img, video, [data-step]")) setPreview(false);
});

async function slideNames() {
  // Without an HTTP server browsers cannot list local directories.
  if (location.protocol === "file:") {
    return ["0.webp", "1.webp", "2.gif", "3.gif", "4.webp", "5.webp", "6.webp", "7.webp"];
  }

  // GitHub Pages builds this list from the folder with Jekyll.
  try {
    const response = await fetch("slides.json");
    return await response.json();
  } catch {
    // Local servers such as python -m http.server provide a directory index instead.
    const response = await fetch(folder);
    const listing = new DOMParser().parseFromString(await response.text(), "text/html");
    return Array.from(listing.links, link => decodeURIComponent(link.getAttribute("href")));
  }
}

function setupGallery(files) {
  const slides = files
    .filter(name => /^[^/]+\.(png|jpe?g|gif|webp|avif|mp4|webm|m4v)$/i.test(name))
    .sort(new Intl.Collator("en", { numeric: true }).compare);

  if (!slides.length) {
    gallery.hidden = true;
    return;
  }

  let index = 0;
  function show(step) {
    index = (index + step + slides.length) % slides.length;
    const name = slides[index];
    const label = `Cat Mecha gameplay, slide ${index + 1} of ${slides.length}`;
    const video = /\.(mp4|webm|m4v)$/i.test(name);
    const media = document.createElement(video ? "video" : "img");
    if (video) {
      media.controls = preview.open;
      media.muted = true;
      media.playsInline = true;
      media.autoplay = !reducedMotion.matches;
      media.loop = true;
      media.setAttribute("aria-label", label);
    } else {
      media.alt = label;
    }

    screenArea.querySelector("video")?.pause();
    media.src = folder + encodeURIComponent(name);
    screenArea.replaceChildren(media);
  }

  show(0);
  if (slides.length === 1) return;
  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener("click", () => show(Number(button.dataset.step)));
  }

  document.addEventListener("keydown", event => {
    if (!preview.open && !gallery.contains(event.target)) return;
    if (event.target.tagName === "VIDEO") return;
    if (event.key === "ArrowLeft") show(-1);
    if (event.key === "ArrowRight") show(1);
  });

  let startX;
  screenArea.addEventListener("pointerdown", event => {
    if (event.pointerType === "touch") startX = event.clientX;
  });
  screenArea.addEventListener("pointercancel", () => { startX = undefined; });
  screenArea.addEventListener("pointerup", event => {
    const distance = event.clientX - startX;
    if (Math.abs(distance) > 48) {
      show(-Math.sign(distance));
      suppressClickUntil = performance.now() + 400;
    }
    startX = undefined;
  });
}

slideNames().then(setupGallery).catch(() => setupGallery(["0.webp"]));

const splash = document.querySelector(".splash");
window.addEventListener("pointermove", event => {
  if (preview.open || event.pointerType !== "mouse" || reducedMotion.matches) return;
  const x = (0.5 - event.clientX / innerWidth) * 3.6;
  const y = (0.5 - event.clientY / innerHeight) * 3.6;
  splash.style.transform = `translate(${x}vw, ${y}vh)`;
});
document.documentElement.addEventListener("pointerleave", () => {
  splash.style.transform = "";
});
