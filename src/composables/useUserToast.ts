import { ref } from "vue";
import { useToastStore } from "@/stores/toast.store";

export function useUserToast() {
  const message = ref("");
  const visible = ref(false);
  let timer: ReturnType<typeof setTimeout> | null = null;

  function show(text: string, duration = 2800) {
    message.value = text;
    visible.value = true;
    useToastStore().show({
      message: text,
      duration,
      type: "success",
    });
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      visible.value = false;
    }, duration);
  }

  return { message, visible, show };
}

