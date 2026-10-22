<script setup lang="ts">
import { useHyperLogo } from "@/composables/useHyperLogo";
import { useReducedMotion } from "@/composables/useA11ySettings";

const reducedMotion = useReducedMotion();
const { currentWord, viewBoxWidth, glyphs, triggerScramble } = useHyperLogo({
  reduceMotion: reducedMotion,
});
</script>

<template>
  <RouterLink
    to="/"
    class="brand-logo-link"
    :aria-label="`Beranda AIRISH — ${currentWord}`"
    @mouseenter="triggerScramble"
    @touchstart.passive="triggerScramble"
  >
    <svg
      class="brand-logo-svg login-logo-svg hyper-logo-svg"
      data-wordplay="true"
      :viewBox="`0 0 ${viewBoxWidth} 177`"
      :aria-label="currentWord"
      role="img"
    >
      <g fill="#ffffff">
        <g
          v-for="(glyph, idx) in glyphs"
          :key="idx"
          class="logo-glyph"
          :data-index="idx"
          :data-char="glyph.char"
          :data-cx="glyph.cx"
        >
          <!-- Authentic AIRISH vector paths when settled/locked -->
          <template v-if="glyph.paths && glyph.isLocked">
            <path v-for="(d, pIdx) in glyph.paths" :key="pIdx" :d="d" />
          </template>

          <!-- Dynamic SVG text matching airish/js/logo-anim.js 1:1 -->
          <text
            v-else
            class="hyper-svg-char"
            :x="glyph.cx"
            y="157"
            text-anchor="middle"
            font-size="192"
            font-weight="200"
            letter-spacing="0.04em"
            font-family="'Poppins', 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            fill="#ffffff"
          >
            {{ glyph.displayChar }}
          </text>
        </g>
      </g>
    </svg>
  </RouterLink>
</template>
