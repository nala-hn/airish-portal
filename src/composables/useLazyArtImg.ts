/** Mirror mockup revealImage — .lazy-art-img stays opacity:0 until .loaded is added. */
export function revealLazyArtImg(img: HTMLImageElement) {
  const apply = () => img.classList.add("loaded");
  if (img.complete) apply();
  else img.addEventListener("load", apply, { once: true });
}
