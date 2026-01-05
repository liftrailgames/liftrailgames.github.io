const splash = document.querySelector(".splash");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

window.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || reducedMotion.matches) return;
  const x = (0.5 - event.clientX / innerWidth) * 3.6;
  const y = (0.5 - event.clientY / innerHeight) * 3.6;
  splash.style.transform = `translate(${x}vw, ${y}vh)`;
});

document.documentElement.addEventListener("pointerleave", () => {
  splash.style.transform = "";
});
