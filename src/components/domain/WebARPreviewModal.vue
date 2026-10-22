<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useUiStore } from "@/stores/ui.store";
import { useWebARPreview, type ARFrame, type ARMode } from "@/composables/useWebARPreview";
import { useI18n } from "@/composables/useI18n";

const open = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    imageUrl: string;
    title?: string;
    dimensions?: string;
  }>(),
  { dimensions: "90 × 90 cm" },
);

const emit = defineEmits<{ (e: "rent"): void }>();

const ui = useUiStore();
const { t } = useI18n();
const toastMessage = ref("");
const viewportRef = ref<HTMLElement | null>(null);
const artworkImgRef = ref<HTMLImageElement | null>(null);
let toastTimer: ReturnType<typeof setTimeout> | null = null;

function showToast(message: string) {
  toastMessage.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMessage.value = "";
  }, 3200);
}

const {
  mode,
  scale,
  frameStyle,
  camRotation,
  showSwitchCam,
  showVideo,
  showRoomBg,
  roomBgSrc,
  flashActive,
  videoRef,
  containerTransform,
  frameClass,
  switchMode,
  toggleCamera,
  selectFrame,
  takeSnapshot,
  onPointerDown,
  onPointerMove,
  onPointerUp,
} = useWebARPreview({ open, onToast: showToast, translate: t, viewportRef, artworkImgRef });

const dimensionLabel = computed(() => `${props.dimensions} • ${t("common.webar.realScale")}`);

watch(open, (v) => ui.setOverlayOpen(v));

function close() {
  open.value = false;
}

function onRent() {
  open.value = false;
  emit("rent");
}

const frames = computed(() => [
  { id: "black" as ARFrame, class: "frame-swatch-black", title: t("common.webar.frameBlack") },
  { id: "wood" as ARFrame, class: "frame-swatch-wood", title: t("common.webar.frameWood") },
  { id: "glass" as ARFrame, class: "frame-swatch-glass", title: t("common.webar.frameGlass") },
]);

const modes = computed(() => [
  { id: "camera" as ARMode, label: t("common.webar.modeCamera") },
  { id: "office" as ARMode, label: t("common.webar.modeOffice") },
  { id: "lounge" as ARMode, label: t("common.webar.modeLounge") },
]);
</script>

<template>
  <Teleport to="body">
    <div
      id="arPreviewModal"
      class="ar-modal"
      :class="{ active: open }"
      role="dialog"
      :aria-label="t('common.webar.dialogLabel')"
    >
      <div id="arFlashEffect" class="ar-snapshot-flash" :class="{ flash: flashActive }" />

      <div class="ar-top-bar">
        <button id="arCloseBtn" type="button" class="ar-btn-circle" :aria-label="t('common.webar.close')" @click="close">✕</button>
        <div class="ar-mode-badge">
          <span class="ar-live-dot" />
          <span id="arModeBadgeText">{{ t("common.webar.simulation") }}</span>
        </div>
        <div class="ar-top-actions">
          <button
            id="arSwitchCamBtn"
            type="button"
            class="ar-btn-circle"
            :aria-label="t('common.webar.switchCamera')"
            :title="t('common.webar.switchCamera')"
            :style="{ display: showSwitchCam ? 'flex' : 'none' }"
            @click="toggleCamera()"
          >
            <i class="ri-refresh-line" :style="{ transform: `rotate(${camRotation}deg)` }" />
          </button>
          <button id="arSnapBtn" type="button" class="ar-btn-circle" :aria-label="t('common.webar.snapshot')" @click="takeSnapshot()">
            <i class="ri-instagram-line" />
          </button>
        </div>
      </div>

      <div id="arViewport" ref="viewportRef" class="ar-viewport">
        <video
          v-show="showVideo"
          id="arCameraVideo"
          ref="videoRef"
          autoplay
          playsinline
          webkit-playsinline
          muted
        />
        <img v-show="showRoomBg" id="arVirtualRoomBg" crossorigin="anonymous" :src="roomBgSrc" :alt="t('common.webar.roomBgAlt')" />

        <div
          id="arArtworkContainer"
          class="ar-artwork-container"
          :style="{ transform: containerTransform }"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
        >
          <span class="ar-dimension-tag ar-hint-tag" id="arHintTag">
            <i class="ri-drag-move-2-line" /> {{ t("common.webar.swipeHint") }}
          </span>
          <div id="arArtworkFrame" :class="frameClass">
            <img
              id="arArtworkImg"
              ref="artworkImgRef"
              crossorigin="anonymous"
              :src="imageUrl"
              :alt="title ?? t('common.webar.previewAlt')"
              class="ar-artwork-img"
            />
          </div>
          <span id="arDimensionTag" class="ar-dimension-tag">{{ dimensionLabel }}</span>
        </div>
      </div>

      <div class="ar-bottom-panel">
        <div class="ar-tabs-row">
          <button
            v-for="m in modes"
            :key="m.id"
            type="button"
            class="ar-tab-btn"
            :class="{ active: mode === m.id }"
            :data-mode="m.id"
            @click="switchMode(m.id)"
          >
            {{ m.label }}
          </button>
        </div>

        <div class="ar-tools-row">
          <div class="ar-scale-tool">
            <span class="ar-scale-label">{{ t("common.webar.scaleLabel") }}</span>
            <input
              id="arScaleSlider"
              v-model.number="scale"
              type="range"
              class="ar-scale-slider"
              min="0.5"
              max="1.6"
              step="0.05"
            />
          </div>

          <div class="ar-frames-picker">
            <span class="ar-scale-label">{{ t("common.webar.frameLabel") }}</span>
            <div
              v-for="f in frames"
              :key="f.id"
              class="frame-swatch"
              :class="[f.class, { active: frameStyle === f.id }]"
              :data-frame="f.id"
              :title="f.title"
              @click="selectFrame(f.id)"
            />
          </div>
        </div>

        <div class="ar-actions-row">
          <button id="arRentDirectBtn" type="button" class="btn btn-primary btn-block" @click="onRent">
            <span>{{ t("common.webar.rentCta") }}</span>
          </button>
        </div>
      </div>

      <div v-if="toastMessage" class="toast-notice show">{{ toastMessage }}</div>
    </div>
  </Teleport>
</template>
