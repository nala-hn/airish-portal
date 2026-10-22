import { nextTick, type Ref } from "vue";

const MORPH_MS = 220;

const DEFAULT_END_SHADOW = "0 20px 50px rgba(0, 0, 0, 0.7), 0 0 30px rgba(148, 210, 189, 0.16)";

export type MorphBoxOptions = {
  className?: string;
  initialBorderRadius?: string;
  initialBoxShadow?: string;
};

export type MorphToHeroOptions = {
  endBorderRadius?: string;
  endBoxShadow?: string;
  onHeaderShow?: () => void;
};

export function waitForHeroRect(heroRef: Ref<HTMLElement | null>, maxMs = 500): Promise<DOMRect | null> {
  const started = performance.now();

  return new Promise((resolve) => {
    const tick = () => {
      const el = heroRef.value;
      const rect = el?.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        resolve(rect);
        return;
      }
      if (performance.now() - started >= maxMs) {
        resolve(null);
        return;
      }
      requestAnimationFrame(tick);
    };
    void nextTick().then(() => requestAnimationFrame(tick));
  });
}

export function createMorphBox(imageSrc: string, startRect: DOMRect, options: MorphBoxOptions = {}): HTMLDivElement {
  const {
    className = "artwork-morph-img-box",
    initialBorderRadius = "16px",
    initialBoxShadow,
  } = options;

  const morphBox = document.createElement("div");
  morphBox.className = className;
  Object.assign(morphBox.style, {
    top: `${startRect.top}px`,
    left: `${startRect.left}px`,
    width: `${startRect.width}px`,
    height: `${startRect.height}px`,
    borderRadius: initialBorderRadius,
    zIndex: "99999",
    ...(initialBoxShadow ? { boxShadow: initialBoxShadow } : {}),
  });
  const morphImg = document.createElement("img");
  morphImg.src = imageSrc;
  morphBox.appendChild(morphImg);
  document.body.appendChild(morphBox);
  void morphBox.offsetWidth;
  return morphBox;
}

export function animateMorphToHero(morphBox: HTMLDivElement, targetRect: DOMRect, options: MorphToHeroOptions = {}) {
  const { endBorderRadius = "28px", endBoxShadow = DEFAULT_END_SHADOW, onHeaderShow } = options;

  requestAnimationFrame(() => {
    morphBox.style.top = `${targetRect.top}px`;
    morphBox.style.left = `${targetRect.left}px`;
    morphBox.style.width = `${targetRect.width}px`;
    morphBox.style.height = `${targetRect.height}px`;
    morphBox.style.borderRadius = endBorderRadius;
    morphBox.style.boxShadow = endBoxShadow;
    onHeaderShow?.();
  });
}

export function finishMorphAfterDelay(
  morphBox: HTMLDivElement,
  callbacks: {
    showHero: () => void;
    onDone?: () => void;
  },
  delayMs = MORPH_MS,
) {
  setTimeout(() => {
    callbacks.showHero();
    morphBox.remove();
    callbacks.onDone?.();
  }, delayMs);
}

export function centerEnterStartRect(): DOMRect {
  const w = Math.min(280, window.innerWidth * 0.55);
  const h = w * 1.15;
  const left = (window.innerWidth - w) / 2;
  const top = window.innerHeight * 0.22;
  return new DOMRect(left, top, w, h);
}

export { MORPH_MS, DEFAULT_END_SHADOW };
