import { onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useA11ySettings } from "@/composables/useA11ySettings";
import { useA11yToast } from "@/composables/useA11yToast";

type SpeechRecognitionCtor = new () => SpeechRecognition;

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const isListening = ref(false);
const SpeechRecognitionClass = typeof window !== "undefined" ? getSpeechRecognition() : null;
let recognition: SpeechRecognition | null = null;
let routerRef: ReturnType<typeof useRouter> | null = null;
let toggleHighContrastRef: (() => void) | null = null;
let showToastRef: ((msg: string) => void) | null = null;
let speechLangRef: ReturnType<typeof useA11ySettings>["speechLang"] | null = null;

function handleVoiceCommand(cmd: string) {
  if (!showToastRef || !routerRef || !toggleHighContrastRef) return;

  showToastRef(`Perintah: "${cmd}"`);

  if (cmd.includes("beranda") || cmd.includes("home") || cmd.includes("awal")) {
    routerRef.push("/");
  } else if (cmd.includes("galeri") || cmd.includes("lukisan") || cmd.includes("karya") || cmd.includes("gallery")) {
    routerRef.push("/artworks");
  } else if (cmd.includes("seniman") || cmd.includes("profil") || cmd.includes("anak") || cmd.includes("artist")) {
    routerRef.push("/artists");
  } else if (cmd.includes("korporat") || cmd.includes("esg") || cmd.includes("b2b") || cmd.includes("paket") || cmd.includes("corporate")) {
    routerRef.push("/artworks");
  } else if (cmd.includes("sewa") || cmd.includes("pesan") || cmd.includes("rent")) {
    routerRef.push("/artworks");
  } else if (cmd.includes("artikel") || cmd.includes("article") || cmd.includes("berita")) {
    routerRef.push("/articles");
  } else if (cmd.includes("kontras") || cmd.includes("gelap") || cmd.includes("terang") || cmd.includes("contrast")) {
    toggleHighContrastRef();
  } else {
    showToastRef(`Perintah "${cmd}" belum terdaftar. Coba: "Galeri" atau "Seniman"`);
  }
}

function initRecognition() {
  if (!SpeechRecognitionClass) return null;

  const instance = new SpeechRecognitionClass();
  instance.continuous = false;
  instance.interimResults = false;
  instance.lang = speechLangRef?.value ?? "id-ID";

  instance.onstart = () => {
    isListening.value = true;
    showToastRef?.('Mendengarkan suara... (Katakan: "Beranda", "Galeri", "Seniman", atau "Sewa")');
  };

  instance.onresult = (event: SpeechRecognitionEvent) => {
    const transcript = event.results[0]?.[0]?.transcript?.toLowerCase().trim() ?? "";
    handleVoiceCommand(transcript);
  };

  instance.onerror = () => {
    isListening.value = false;
  };

  instance.onend = () => {
    isListening.value = false;
  };

  return instance;
}

function toggleVoiceNavigation() {
  if (!SpeechRecognitionClass) {
    showToastRef?.("Fitur navigasi suara memerlukan peramban Google Chrome atau Safari.");
    return;
  }

  if (!recognition) {
    recognition = initRecognition();
  }

  if (!recognition) return;

  recognition.lang = speechLangRef?.value ?? "id-ID";

  if (isListening.value) {
    recognition.stop();
    return;
  }

  try {
    recognition.start();
  } catch {
    isListening.value = false;
  }
}

export function useVoiceNavigation() {
  const router = useRouter();
  const { speechLang, toggleHighContrast } = useA11ySettings();
  const { showToast } = useA11yToast();

  routerRef = router;
  toggleHighContrastRef = toggleHighContrast;
  showToastRef = showToast;
  speechLangRef = speechLang;

  watch(speechLang, (lang) => {
    if (recognition) recognition.lang = lang;
  });

  onUnmounted(() => {
    if (recognition && isListening.value) {
      recognition.stop();
    }
  });

  return { isListening, toggleVoiceNavigation };
}
