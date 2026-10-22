import { defineStore } from "pinia";
import { ref } from "vue";
import type { ToastItem, ToastOptions, ToastType } from "@/types/toast";

const DEFAULT_DURATION = 4000;
const MAX_CONCURRENT_TOASTS = 4;

let nextId = 1;

export const useToastStore = defineStore("toast", () => {
  const toasts = ref<ToastItem[]>([]);

  function dismiss(id: string) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  function clear() {
    toasts.value = [];
  }

  function show(optionsOrMessage: ToastOptions | string): string {
    const options: ToastOptions =
      typeof optionsOrMessage === "string"
        ? { message: optionsOrMessage }
        : optionsOrMessage;

    const id = options.id || `toast-${Date.now()}-${nextId++}`;
    const type: ToastType = options.type ?? "info";
    const duration = options.duration !== undefined ? options.duration : DEFAULT_DURATION;
    const dismissible = options.dismissible !== undefined ? options.dismissible : true;

    // Check if duplicate message already showing
    const existingIndex = toasts.value.findIndex((t) => t.id === id);
    const newToast: ToastItem = {
      id,
      type,
      title: options.title,
      message: options.message,
      duration,
      action: options.action,
      dismissible,
      createdAt: Date.now(),
    };

    if (existingIndex >= 0) {
      toasts.value[existingIndex] = newToast;
    } else {
      toasts.value = [newToast, ...toasts.value].slice(0, MAX_CONCURRENT_TOASTS);
    }

    return id;
  }

  function success(message: string, options?: Omit<Partial<ToastOptions>, "message">): string {
    return show({ ...options, message, type: "success" });
  }

  function error(message: string, options?: Omit<Partial<ToastOptions>, "message">): string {
    return show({
      ...options,
      message,
      type: "error",
      duration: options?.duration ?? 5000, // Give users a bit more time to read errors
    });
  }

  function warning(message: string, options?: Omit<Partial<ToastOptions>, "message">): string {
    return show({
      ...options,
      message,
      type: "warning",
      duration: options?.duration ?? 4500,
    });
  }

  function info(message: string, options?: Omit<Partial<ToastOptions>, "message">): string {
    return show({ ...options, message, type: "info" });
  }

  return {
    toasts,
    show,
    success,
    error,
    warning,
    info,
    dismiss,
    clear,
  };
});
