import { computed, onBeforeUnmount, ref } from "vue";

export type TtsState = "idle" | "playing" | "paused";

export function useTextToSpeech(defaultLang = "id-ID") {
  const isSupported = typeof window !== "undefined" && "speechSynthesis" in window;
  const state = ref<TtsState>("idle");
  const currentText = ref("");
  let currentUtterance: SpeechSynthesisUtterance | null = null;
  const availableVoices = ref<SpeechSynthesisVoice[]>([]);

  function loadVoices() {
    if (!isSupported) return;
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      availableVoices.value = voices;
    }
  }

  if (isSupported) {
    loadVoices();
    if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  function getBestVoice(targetLang: string): SpeechSynthesisVoice | null {
    if (!availableVoices.value.length) loadVoices();
    const voices = availableVoices.value;

    // 1. Exact match (e.g. "id-ID")
    const exact = voices.find((v) => v.lang.replace("_", "-").toLowerCase() === targetLang.toLowerCase());
    if (exact) return exact;

    // 2. Language code prefix (e.g. starts with "id" or "in" for Indonesian)
    const langPrefix = targetLang.split("-")[0]?.toLowerCase() ?? "id";
    const prefixMatch = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith(langPrefix) ||
        (langPrefix === "id" && v.lang.toLowerCase().startsWith("in")),
    );
    if (prefixMatch) return prefixMatch;

    // 3. Name match for Indonesia
    if (langPrefix === "id") {
      const nameMatch = voices.find((v) => v.name.toLowerCase().includes("indonesia"));
      if (nameMatch) return nameMatch;
    }

    return null;
  }

  function stop() {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    state.value = "idle";
    currentUtterance = null;
  }

  function pause() {
    if (!isSupported) return;
    if (state.value === "playing") {
      window.speechSynthesis.pause();
      state.value = "paused";
    }
  }

  function resume() {
    if (!isSupported) return;
    if (state.value === "paused") {
      window.speechSynthesis.resume();
      state.value = "playing";
      // Workaround for browser bug where resume might be stuck if paused long
      setTimeout(() => {
        if (window.speechSynthesis.paused && state.value === "playing") {
          window.speechSynthesis.resume();
        }
      }, 100);
    }
  }

  function speak(text: string, lang = defaultLang) {
    if (!isSupported || !text.trim()) return;

    // If already speaking the same text and is paused, simply resume
    if (state.value === "paused" && currentText.value === text) {
      resume();
      return;
    }

    // Cancel any previous speech
    window.speechSynthesis.cancel();

    currentText.value = text;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;

    // Explicitly set Indonesian voice if available
    const voice = getBestVoice(lang);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      state.value = "playing";
    };

    utterance.onpause = () => {
      state.value = "paused";
    };

    utterance.onresume = () => {
      state.value = "playing";
    };

    utterance.onend = () => {
      state.value = "idle";
      currentUtterance = null;
    };

    utterance.onerror = (e) => {
      // Don't treat manual cancellation as an unhandled error
      if (e.error !== "canceled" && e.error !== "interrupted") {
        console.warn("[TTS Speech Error]", e);
      }
      state.value = "idle";
      currentUtterance = null;
    };

    currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
    state.value = "playing";
  }

  function toggle(text: string, lang = defaultLang) {
    if (!isSupported) return;

    if (state.value === "playing") {
      pause();
    } else if (state.value === "paused") {
      resume();
    } else {
      speak(text, lang);
    }
  }

  onBeforeUnmount(() => {
    stop();
  });

  const isPlaying = computed(() => state.value === "playing");
  const isPaused = computed(() => state.value === "paused");
  const isSpeaking = computed(() => state.value === "playing" || state.value === "paused");

  return {
    isSupported,
    state,
    isPlaying,
    isPaused,
    isSpeaking,
    speak,
    pause,
    resume,
    stop,
    toggle,
  };
}
