import { ref } from "vue";
import { extractErrorMessage } from "@/lib/api-error";

export function useAuthForm() {
  const submitting = ref(false);
  const error = ref<string | null>(null);

  function clearError() {
    error.value = null;
  }

  async function runSubmit(task: () => Promise<void>) {
    submitting.value = true;
    error.value = null;
    try {
      await task();
    } catch (e) {
      error.value = extractErrorMessage(e, "Terjadi kesalahan pada formulir");
      throw e;
    } finally {
      submitting.value = false;
    }
  }

  return { submitting, error, clearError, runSubmit };
}
