import { computed, nextTick, onUnmounted, ref, watch, type Ref } from "vue";
import { captureARSnapshot, saveSnapshotBlob } from "./useARSnapshot";

export type ARMode = "camera" | "office" | "lounge";
export type ARFrame = "black" | "wood" | "glass";

const ROOM_OFFICE = "/images/room-office.svg";
const ROOM_LOUNGE = "/images/room-lounge.svg";

function isSecureContext(): boolean {
  return (
    window.isSecureContext ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  );
}

function isMobileViewport(): boolean {
  return window.innerWidth <= 640;
}

export function useWebARPreview(options: {
  open: Ref<boolean>;
  onToast?: (message: string) => void;
  translate?: (key: string) => string;
  viewportRef?: Ref<HTMLElement | null>;
  artworkImgRef?: Ref<HTMLImageElement | null>;
}) {
  const tr = (key: string) => options.translate?.(key) ?? key;
  const mode = ref<ARMode>("camera");
  const scale = ref(1);
  const frameStyle = ref<ARFrame>("black");
  const facingMode = ref<"environment" | "user">("environment");
  const camRotation = ref(0);
  const showSwitchCam = ref(false);
  const showVideo = ref(false);
  const showRoomBg = ref(false);
  const roomBgSrc = ref(ROOM_OFFICE);
  const flashActive = ref(false);

  const translateX = ref(0);
  const translateY = ref(0);
  const isDragging = ref(false);

  const videoRef = ref<HTMLVideoElement | null>(null);
  let stream: MediaStream | null = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let pointerStartX = 0;
  let pointerStartY = 0;

  const containerTransform = computed(
    () => `translate(${translateX.value}px, ${translateY.value}px) scale(${scale.value})`,
  );

  const frameClass = computed(() => `ar-artwork-frame frame-${frameStyle.value}`);

  function toast(message: string) {
    options.onToast?.(message);
  }

  function resetPosition() {
    translateX.value = 0;
    translateY.value = isMobileViewport() ? -45 : -15;
  }

  function resetControls() {
    scale.value = 1;
    frameStyle.value = "black";
    facingMode.value = "environment";
    camRotation.value = 0;
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      stream = null;
    }
    if (videoRef.value) {
      videoRef.value.srcObject = null;
    }
  }

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const msg =
        !isSecureContext() || isMobile
          ? tr("common.webar.toast.httpsRequired")
          : tr("common.webar.toast.noCameraSupport");
      fallbackToMockup(msg);
      return;
    }

    stopCamera();

    try {
      const targetFacing = facingMode.value;
      let mediaStream: MediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: targetFacing } },
          audio: false,
        });
      } catch {
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      stream = mediaStream;
      const video = videoRef.value;
      if (!video) return;

      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      video.muted = true;
      video.srcObject = stream;
      video.style.transform = targetFacing === "user" ? "scaleX(-1)" : "none";

      await new Promise<void>((resolve) => {
        if (video.readyState >= 1) {
          resolve();
        } else {
          video.onloadedmetadata = () => resolve();
          setTimeout(resolve, 600);
        }
      });

      try {
        await video.play();
      } catch (err) {
        console.warn("Video play error:", err);
      }
    } catch (err) {
      const error = err as { name?: string };
      const deniedMsg =
        error.name === "NotAllowedError" || error.name === "PermissionDeniedError"
          ? tr("common.webar.toast.permissionDenied")
          : tr("common.webar.toast.cameraUnavailable");
      fallbackToMockup(deniedMsg);
    }
  }

  function fallbackToMockup(message: string) {
    toast(message);
    void switchMode("office");
  }

  async function switchMode(nextMode: ARMode) {
    mode.value = nextMode;

    if (nextMode === "camera") {
      showSwitchCam.value = true;
      showRoomBg.value = false;
      showVideo.value = true;
      await nextTick();
      await startCamera();
      return;
    }

    showSwitchCam.value = false;
    stopCamera();
    showVideo.value = false;
    showRoomBg.value = true;
    roomBgSrc.value = nextMode === "lounge" ? ROOM_LOUNGE : ROOM_OFFICE;
  }

  async function openPreview() {
    resetControls();
    resetPosition();
    document.body.classList.add("ar-modal-open");

    const hasCamera = isSecureContext() && !!navigator.mediaDevices?.getUserMedia;
    if (hasCamera) {
      await switchMode("camera");
    } else {
      await switchMode("office");
    }
  }

  function closePreview() {
    document.body.classList.remove("ar-modal-open");
    stopCamera();
    showSwitchCam.value = false;
    showVideo.value = false;
    showRoomBg.value = false;
    isDragging.value = false;
  }

  async function toggleCamera() {
    if (mode.value !== "camera") return;
    camRotation.value += 180;
    facingMode.value = facingMode.value === "environment" ? "user" : "environment";
    await nextTick();
    await startCamera();
    toast(facingMode.value === "environment" ? tr("common.webar.toast.switchRear") : tr("common.webar.toast.switchFront"));
  }

  function selectFrame(frame: ARFrame) {
    frameStyle.value = frame;
  }

  async function takeSnapshot() {
    flashActive.value = true;
    setTimeout(() => {
      flashActive.value = false;
    }, 300);

    try {
      const blob = await captureARSnapshot({
        viewportEl: options.viewportRef?.value ?? null,
        videoEl: videoRef.value,
        roomBgSrc: roomBgSrc.value,
        artworkImgEl: options.artworkImgRef?.value ?? null,
        mode: mode.value,
        facingMode: facingMode.value,
      });
      const result = await saveSnapshotBlob(blob);
      if (result === "share") {
        toast(tr("common.webar.toast.snapshotShare"));
      } else if (result === "download") {
        toast(tr("common.webar.toast.snapshotSaved"));
      }
    } catch (err) {
      console.warn("AR snapshot failed:", err);
      toast(err instanceof Error ? err.message : tr("common.webar.toast.snapshotFailed"));
    }
  }

  function onPointerDown(e: PointerEvent) {
    isDragging.value = true;
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
    dragStartX = translateX.value;
    dragStartY = translateY.value;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: PointerEvent) {
    if (!isDragging.value) return;
    translateX.value = dragStartX + (e.clientX - pointerStartX);
    translateY.value = dragStartY + (e.clientY - pointerStartY);
  }

  function onPointerUp(e: PointerEvent) {
    isDragging.value = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* pointer may already be released */
    }
  }

  watch(
    () => options.open.value,
    (isOpen, wasOpen) => {
      if (isOpen && !wasOpen) {
        void openPreview();
      } else if (!isOpen && wasOpen) {
        closePreview();
      }
    },
    { immediate: true },
  );

  watch(scale, () => {
    /* transform is reactive via containerTransform */
  });

  onUnmounted(closePreview);

  return {
    mode,
    scale,
    frameStyle,
    camRotation,
    showSwitchCam,
    showVideo,
    showRoomBg,
    roomBgSrc,
    flashActive,
    translateX,
    translateY,
    isDragging,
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
    closePreview,
  };
}
