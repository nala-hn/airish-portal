import { onMounted, onUnmounted, type Ref } from "vue";

export type PinRatio = "tall" | "standard" | "portrait" | "square";

const ratioPatterns: PinRatio[] = ["tall", "standard", "portrait", "square", "standard", "tall", "portrait", "square"];

export function getPinRatio(index: number): PinRatio {
  return ratioPatterns[index % ratioPatterns.length];
}

export function getRegency(city: string): string {
  const part = city.split(",")[0]?.trim();
  return part || city;
}

export function alignMasonryBottom(gridEl: HTMLElement | null) {
  if (!gridEl) return;
  const cards = Array.from(gridEl.querySelectorAll<HTMLElement>(".artist-pin-card"));
  if (cards.length < 2) return;

  cards.forEach((c) => {
    const wrap = c.querySelector<HTMLElement>(".artist-pin-img-wrap");
    if (wrap) wrap.style.height = "";
  });

  const cols: { x: number; cards: { card: HTMLElement; rect: DOMRect }[] }[] = [];
  cards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    let col = cols.find((c) => Math.abs(c.x - rect.x) < 20);
    if (!col) {
      col = { x: rect.x, cards: [] };
      cols.push(col);
    }
    col.cards.push({ card, rect });
  });

  if (cols.length < 2) return;
  cols.sort((a, b) => a.x - b.x);

  const colBottoms = cols.map((col) => {
    const last = col.cards[col.cards.length - 1]!;
    return { card: last.card, bottom: last.card.getBoundingClientRect().bottom };
  });

  const maxBottom = Math.max(...colBottoms.map((c) => c.bottom));

  colBottoms.forEach((cb) => {
    const diff = maxBottom - cb.bottom;
    if (diff > 1) {
      const wrap = cb.card.querySelector<HTMLElement>(".artist-pin-img-wrap");
      if (wrap) {
        const currentWrapHeight = wrap.getBoundingClientRect().height;
        wrap.style.height = `${Math.round(currentWrapHeight + diff)}px`;
      }
    }
  });
}

export function useArtistMasonry(gridRef: Ref<HTMLElement | null>) {
  function scheduleAlign() {
    requestAnimationFrame(() => {
      alignMasonryBottom(gridRef.value);
      setTimeout(() => alignMasonryBottom(gridRef.value), 80);
      setTimeout(() => alignMasonryBottom(gridRef.value), 250);
    });
  }

  function onImageLoad() {
    scheduleAlign();
  }

  function onResize() {
    alignMasonryBottom(gridRef.value);
  }

  onMounted(() => {
    window.addEventListener("resize", onResize, { passive: true });
    scheduleAlign();
  });

  onUnmounted(() => window.removeEventListener("resize", onResize));

  return { scheduleAlign, onImageLoad, getPinRatio, getRegency };
}
