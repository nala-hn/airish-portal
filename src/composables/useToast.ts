import { useToastStore } from "@/stores/toast.store";
import type { ToastOptions } from "@/types/toast";

export function useToast() {
  const store = useToastStore();

  return {
    show: (opts: ToastOptions | string) => store.show(opts),
    success: (message: string, opts?: Omit<Partial<ToastOptions>, "message">) =>
      store.success(message, opts),
    error: (message: string, opts?: Omit<Partial<ToastOptions>, "message">) =>
      store.error(message, opts),
    warning: (message: string, opts?: Omit<Partial<ToastOptions>, "message">) =>
      store.warning(message, opts),
    info: (message: string, opts?: Omit<Partial<ToastOptions>, "message">) =>
      store.info(message, opts),
    dismiss: (id: string) => store.dismiss(id),
    clear: () => store.clear(),
  };
}
