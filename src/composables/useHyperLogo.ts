import { onMounted, onUnmounted, ref, watch, type Ref } from "vue";

const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const WORDPLAY_WORDS = [
  "AIRISH",
  "DIVERSITY",
  "INCLUSIVE",
  "EQUALITY",
  "ACCESSIBILITY",
  "BELONGING",
];

export const AIRISH_PATHS: string[][] = [
  ["M 103.00 19.49 L 40.05 156.00 L 41.00 157.07 L 49.00 157.07 L 50.76 156.00 L 103.79 39.00 L 107.00 32.21 L 108.00 31.25 L 109.28 33.00 L 113.42 42.00 L 164.75 155.00 L 166.00 156.85 L 166.67 157.00 L 175.24 157.00 L 175.92 156.00 L 173.36 150.00 L 113.44 20.00 L 112.00 19.19 L 103.00 19.49 Z"],
  ["M 261.00 19.45 L 260.48 20.00 L 260.50 156.00 L 261.00 156.82 L 262.00 157.05 L 269.00 157.05 L 270.00 156.87 L 270.58 155.00 L 270.58 20.00 L 269.00 19.30 L 261.00 19.45 Z"],
  ["M 378.00 19.56 L 377.64 27.00 L 378.00 27.87 L 379.00 28.29 L 436.00 28.57 L 447.00 30.67 L 453.00 32.96 L 461.00 37.84 L 467.67 46.00 L 471.00 54.00 L 472.30 61.00 L 472.45 65.00 L 471.37 76.00 L 467.17 86.00 L 461.00 93.04 L 456.89 96.00 L 450.00 99.47 L 440.00 102.07 L 433.00 102.75 L 380.00 103.01 L 378.00 103.43 L 377.64 105.00 L 378.00 156.63 L 379.00 157.06 L 386.00 157.07 L 387.00 156.96 L 387.69 156.00 L 387.70 113.00 L 388.09 112.00 L 429.00 111.72 L 440.00 111.05 L 443.54 115.00 L 472.78 156.00 L 475.00 157.06 L 484.00 156.81 L 484.21 156.00 L 482.16 153.00 L 450.74 109.00 L 463.00 103.22 L 469.99 98.00 L 475.18 92.00 L 480.17 82.00 L 482.35 72.00 L 482.70 65.00 L 482.25 58.00 L 479.43 47.00 L 474.38 38.00 L 471.00 34.19 L 466.22 30.00 L 460.00 25.99 L 454.00 23.40 L 444.00 20.59 L 437.00 19.67 L 426.00 19.19 L 380.00 19.19 L 378.00 19.56 Z"],
  ["M 579.00 19.56 L 578.61 20.00 L 578.63 156.00 L 580.00 157.05 L 587.00 157.05 L 588.00 156.96 L 588.64 156.00 L 588.65 20.00 L 587.00 19.30 L 579.00 19.56 Z"],
  ["M 723.00 18.90 L 713.00 20.79 L 707.00 23.10 L 702.00 25.79 L 697.00 29.41 L 690.43 37.00 L 686.69 46.00 L 685.67 53.00 L 686.30 62.00 L 688.76 70.00 L 692.00 74.69 L 697.59 80.00 L 707.00 85.32 L 715.00 88.17 L 753.00 98.73 L 762.00 103.52 L 766.08 107.00 L 768.50 110.00 L 770.64 115.00 L 771.62 122.00 L 770.34 130.00 L 768.53 134.00 L 766.41 137.00 L 762.42 141.00 L 759.00 143.35 L 752.00 146.43 L 742.00 148.57 L 736.00 149.01 L 725.00 148.78 L 711.00 146.13 L 705.00 144.02 L 698.00 140.54 L 694.00 138.10 L 687.00 132.52 L 685.68 133.00 L 682.14 139.00 L 686.00 143.22 L 691.26 147.00 L 702.00 152.43 L 709.00 154.73 L 724.00 157.57 L 732.00 157.96 L 747.00 156.74 L 756.00 154.41 L 765.44 150.00 L 771.00 145.76 L 776.02 140.00 L 778.97 135.00 L 781.43 126.00 L 781.36 116.00 L 779.48 109.00 L 777.32 105.00 L 773.32 100.00 L 768.00 95.54 L 763.00 92.75 L 749.00 87.72 L 719.00 79.46 L 710.00 76.12 L 706.00 73.67 L 700.63 69.00 L 697.01 63.00 L 695.68 56.00 L 696.33 49.00 L 698.40 43.00 L 702.00 38.05 L 705.00 35.10 L 710.00 31.69 L 718.00 28.83 L 731.00 27.12 L 745.00 27.88 L 759.00 31.61 L 772.00 38.16 L 775.69 31.00 L 775.00 29.84 L 773.00 28.54 L 766.00 24.86 L 752.00 20.21 L 739.00 18.27 L 723.00 18.90 Z"],
  [
    "M 875.00 19.73 L 874.79 156.00 L 876.00 157.07 L 883.00 157.07 L 884.00 157.00 L 884.85 156.00 L 884.85 20.00 L 883.00 19.19 L 876.00 19.19 L 875.00 19.73 Z",
    "M 978.00 19.24 L 977.24 20.00 L 977.00 82.16 L 975.00 82.55 L 902.00 82.60 L 901.37 84.00 L 901.37 90.00 L 901.60 91.00 L 903.00 91.40 L 975.00 91.40 L 977.00 91.81 L 977.26 156.00 L 978.00 156.95 L 985.00 157.07 L 987.00 156.19 L 987.12 155.00 L 987.12 20.00 L 986.00 19.23 L 978.00 19.24 Z",
  ],
];

export interface HyperGlyph {
  char: string;
  displayChar: string;
  cx: number;
  isLocked: boolean;
  paths: string[] | null;
}

export function computeLayout(word: string) {
  if (word === "AIRISH") {
    return {
      viewBoxWidth: 1024,
      chars: [
        { char: "A", cx: 108, paths: AIRISH_PATHS[0]! },
        { char: "I", cx: 265, paths: AIRISH_PATHS[1]! },
        { char: "R", cx: 431, paths: AIRISH_PATHS[2]! },
        { char: "I", cx: 583, paths: AIRISH_PATHS[3]! },
        { char: "S", cx: 733, paths: AIRISH_PATHS[4]! },
        { char: "H", cx: 931, paths: AIRISH_PATHS[5]! },
      ],
    };
  }

  const L = word.length;
  const widths: number[] = [];
  for (let i = 0; i < L; i++) {
    const c = word[i]!;
    let w = 150; // generous tracking matching AIRISH logo
    if (c === "I") w = 85;
    else if (c === "M" || c === "W") w = 190;
    else if (c === "J" || c === "L") w = 120;
    else if (c === "A" || c === "O" || c === "Q" || c === "G") w = 160;
    widths.push(w);
  }

  const sumWidths = widths.reduce((a, b) => a + b, 0);
  const sideMargin = 75;
  const viewBoxWidth = Math.max(1024, sumWidths + sideMargin * 2);
  const remaining = viewBoxWidth - sumWidths;
  let currentX = remaining / 2;

  const chars: { char: string; cx: number; paths: string[] | null }[] = [];
  for (let i = 0; i < L; i++) {
    const w = widths[i]!;
    const cx = Math.round(currentX + w / 2);
    chars.push({ char: word[i]!, cx, paths: null });
    currentX += w;
  }

  return { viewBoxWidth, chars };
}

function getRandomChar(): string {
  return CHARSET[Math.floor(Math.random() * CHARSET.length)]!;
}

export interface UseHyperLogoOptions {
  words?: string[];
  reduceMotion?: boolean | Ref<boolean>;
  scrambleDuration?: number;
  holdDuration?: number;
  tickInterval?: number;
  initialDelay?: number;
}

export function useHyperLogo(options: UseHyperLogoOptions = {}) {
  const words = options.words ?? WORDPLAY_WORDS;
  const scrambleDuration = options.scrambleDuration ?? 1100; // ms
  const holdDuration = options.holdDuration ?? 2600; // ms
  const tickInterval = options.tickInterval ?? 38; // ms
  const initialDelay = options.initialDelay ?? 2200; // ms

  const isReduced = () => {
    const rm = options.reduceMotion;
    if (typeof rm === "object" && rm && "value" in rm) {
      return Boolean(rm.value);
    }
    return Boolean(rm);
  };

  const wordIndex = ref(0);
  const currentWord = ref(words[0] || "AIRISH");
  const initialLayout = computeLayout(currentWord.value);
  const viewBoxWidth = ref(initialLayout.viewBoxWidth);
  const glyphs = ref<HyperGlyph[]>(
    initialLayout.chars.map((item) => ({
      char: item.char,
      displayChar: item.char,
      cx: item.cx,
      isLocked: true,
      paths: item.paths,
    })),
  );

  let animFrameId: number | null = null;
  let holdTimer: ReturnType<typeof setTimeout> | null = null;
  let isAnimating = false;

  function stopAll() {
    if (animFrameId !== null) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    if (holdTimer !== null) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    isAnimating = false;
  }

  function scheduleNext() {
    if (holdTimer !== null) clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      if (!document.hidden) {
        scrambleToNext();
      } else {
        scheduleNext();
      }
    }, holdDuration);
  }

  function scrambleToNext() {
    if (isAnimating && animFrameId !== null) {
      cancelAnimationFrame(animFrameId);
    }
    if (holdTimer !== null) {
      clearTimeout(holdTimer);
    }

    wordIndex.value = (wordIndex.value + 1) % words.length;
    const targetWord = words[wordIndex.value] || "AIRISH";
    currentWord.value = targetWord;

    const layout = computeLayout(targetWord);
    viewBoxWidth.value = layout.viewBoxWidth;

    if (isReduced()) {
      glyphs.value = layout.chars.map((item) => ({
        char: item.char,
        displayChar: item.char,
        cx: item.cx,
        isLocked: true,
        paths: item.paths,
      }));
      scheduleNext();
      return;
    }

    // Initialize glyphs for scramble phase
    glyphs.value = layout.chars.map((item) => ({
      char: item.char,
      displayChar: getRandomChar(),
      cx: item.cx,
      isLocked: false,
      paths: item.paths,
    }));

    isAnimating = true;
    const startTime = performance.now();
    let lastTick = startTime;

    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / scrambleDuration, 1);
      const shouldTick = now - lastTick >= tickInterval;
      if (shouldTick) {
        lastTick = now;
      }

      const totalGlyphs = glyphs.value.length;
      glyphs.value = glyphs.value.map((glyph, index) => {
        const isLocked = progress * totalGlyphs >= index + 1;

        if (isLocked) {
          return {
            ...glyph,
            displayChar: glyph.char,
            isLocked: true,
          };
        } else {
          return {
            ...glyph,
            displayChar: shouldTick ? getRandomChar() : glyph.displayChar,
            isLocked: false,
          };
        }
      });

      if (progress < 1) {
        animFrameId = requestAnimationFrame(step);
      } else {
        isAnimating = false;
        animFrameId = null;
        scheduleNext();
      }
    }

    animFrameId = requestAnimationFrame(step);
  }

  function onVisibilityChange() {
    if (!document.hidden && !isAnimating) {
      scheduleNext();
    }
  }

  onMounted(() => {
    document.addEventListener("visibilitychange", onVisibilityChange);

    holdTimer = setTimeout(() => {
      if (!document.hidden) {
        scrambleToNext();
      }
    }, initialDelay);

    const rm = options.reduceMotion;
    if (typeof rm === "object" && rm && "value" in rm) {
      watch(rm as Ref<boolean>, (val) => {
        if (val) stopAll();
        else scheduleNext();
      });
    }
  });

  onUnmounted(() => {
    document.removeEventListener("visibilitychange", onVisibilityChange);
    stopAll();
  });

  return {
    currentWord,
    viewBoxWidth,
    glyphs,
    triggerScramble: scrambleToNext,
  };
}
