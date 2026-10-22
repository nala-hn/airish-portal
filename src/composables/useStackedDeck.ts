import { nextTick, onMounted, onUnmounted, ref, watch, type Ref } from "vue";

export function useStackedDeck(
  containerRef: Ref<HTMLElement | null>,
  cardCount: Ref<number>,
  options: { reduceMotion?: boolean | Ref<boolean>; onIndexChange?: (index: number) => void } = {},
) {
  const currentIndex = ref(0);
  const isAnimating = ref(false);
  let autoTimer: ReturnType<typeof setInterval> | null = null;
  let startX = 0;
  let diffX = 0;
  let isDragging = false;

  function isReduced() {
    const rm = options.reduceMotion;
    if (rm && typeof rm === "object" && "value" in rm) return rm.value;
    return !!rm;
  }

  function getCards() {
    return containerRef.value ? Array.from(containerRef.value.querySelectorAll<HTMLElement>(".stacked-card")) : [];
  }

  function updateStackPositions() {
    const cards = getCards();
    const total = cards.length;
    if (!total) return;

    cards.forEach((card, idx) => {
      const relativePos = (idx - currentIndex.value + total) % total;
      card.classList.remove("pos-0", "pos-1", "pos-2", "pos-3", "pos-4");
      card.classList.add(`pos-${Math.min(relativePos, 4)}`);
      card.style.transform = "";
      card.style.opacity = "";
      card.style.zIndex = "";
      card.style.transition = "";
      card.style.pointerEvents = relativePos === 0 ? "auto" : "none";
    });

    options.onIndexChange?.(currentIndex.value);
  }

  function goTo(target: number) {
    if (isAnimating.value || target === currentIndex.value) return;
    currentIndex.value = target;
    updateStackPositions();
    restartAuto();
  }

  function next(exitY = 40) {
    if (isAnimating.value) return;
    const cards = getCards();
    if (!cards.length) return;
    isAnimating.value = true;
    pauseAuto();

    const total = cards.length;
    const exiting = cards[currentIndex.value];
    const nextIndex = (currentIndex.value + 1) % total;

    if (exiting) {
      exiting.style.transition = "transform 0.5s cubic-bezier(0.4, 0, 0.6, 1), opacity 0.5s cubic-bezier(0.4, 0, 0.6, 1)";
      exiting.style.transform = `translate3d(-130%, ${exitY}px, 0) rotate(-22deg) scale(0.85)`;
      exiting.style.opacity = "0";
      exiting.style.zIndex = "20";
    }

    setTimeout(() => {
      currentIndex.value = nextIndex;
      updateStackPositions();
    }, 50);

    setTimeout(() => {
      if (exiting) {
        exiting.style.transition = "none";
        exiting.style.transform = "";
        exiting.style.opacity = "";
        exiting.style.zIndex = "";
        void exiting.offsetHeight;
        exiting.style.transition = "";
      }
      isAnimating.value = false;
      restartAuto();
    }, 520);
  }

  function prev(exitY = 40) {
    if (isAnimating.value) return;
    const cards = getCards();
    if (!cards.length) return;
    isAnimating.value = true;
    pauseAuto();

    const total = cards.length;
    const prevIndex = (currentIndex.value - 1 + total) % total;
    const incoming = cards[prevIndex];

    if (incoming) {
      incoming.style.transition = "none";
      incoming.style.transform = `translate3d(-130%, ${exitY}px, 0) rotate(-22deg) scale(0.85)`;
      incoming.style.opacity = "0";
      incoming.style.zIndex = "20";
      void incoming.offsetHeight;
      incoming.style.transition = "transform 0.5s cubic-bezier(0.34, 1.2, 0.64, 1), opacity 0.5s cubic-bezier(0.34, 1.2, 0.64, 1)";
    }

    requestAnimationFrame(() => {
      currentIndex.value = prevIndex;
      if (incoming) {
        incoming.style.transform = "";
        incoming.style.opacity = "1";
        incoming.style.zIndex = "10";
      }
      updateStackPositions();
      setTimeout(() => {
        if (incoming) {
          incoming.style.transition = "";
          incoming.style.transform = "";
          incoming.style.opacity = "";
          incoming.style.zIndex = "";
        }
        isAnimating.value = false;
        restartAuto();
      }, 520);
    });
  }

  function onPointerDown(e: PointerEvent) {
    if (isAnimating.value) return;
    isDragging = true;
    startX = e.clientX;
    diffX = 0;
    containerRef.value?.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: PointerEvent) {
    if (!isDragging || isAnimating.value) return;
    diffX = e.clientX - startX;
    const cards = getCards();
    const active = cards[currentIndex.value];
    if (active) {
      const rotate = diffX * 0.08;
      const progress = Math.min(Math.abs(diffX) / 160, 1);
      const scale = Math.max(0.85, 1 - progress * 0.15);
      active.style.transition = "none";
      active.style.transform = `translate3d(${diffX}px, 0, 0) rotate(${rotate}deg) scale(${scale})`;
      active.style.opacity = `${1 - Math.min(Math.abs(diffX) / 300, 0.2)}`;
    }
  }

  function onPointerUp() {
    if (!isDragging) return;
    isDragging = false;
    const cards = getCards();
    const active = cards[currentIndex.value];
    if (active) {
      active.style.transition = "";
      active.style.transform = "";
      active.style.opacity = "";
    }
    if (diffX < -80) next();
    else if (diffX > 80) prev();
    else updateStackPositions();
    diffX = 0;
  }

  function pauseAuto() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = null;
  }

  function restartAuto() {
    pauseAuto();
    if (isReduced()) return;
    autoTimer = setInterval(() => next(), 6000);
  }

  onMounted(async () => {
    await nextTick();
    updateStackPositions();
    restartAuto();

    const rm = options.reduceMotion;
    if (rm && typeof rm === "object" && "value" in rm) {
      watch(rm as Ref<boolean>, (val) => {
        if (val) pauseAuto();
        else restartAuto();
      });
    }
    const el = containerRef.value;
    if (!el) return;
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);
  });

  onUnmounted(() => {
    pauseAuto();
    const el = containerRef.value;
    if (!el) return;
    el.removeEventListener("pointerdown", onPointerDown);
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerup", onPointerUp);
    el.removeEventListener("pointercancel", onPointerUp);
  });

  return { currentIndex, goTo, next, prev, updateStackPositions };
}
