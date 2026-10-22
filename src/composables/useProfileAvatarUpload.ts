import { ref } from "vue";
import { uploadService } from "@/services/upload.service";
import { useAuthStore } from "@/stores/auth.store";
import { useI18n } from "@/composables/useI18n";
import { extractErrorMessage } from "@/lib/api-error";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ACCEPT_IMAGES = "image/jpeg,image/png,image/webp,image/gif,image/*";

export function useProfileAvatarUpload() {
  const { t } = useI18n();
  const auth = useAuthStore();
  const fileInputRef = ref<HTMLInputElement | null>(null);
  const uploading = ref(false);

  function openPicker() {
    if (uploading.value) return;
    fileInputRef.value?.click();
  }

  async function onFileChange(e: Event): Promise<{ ok: true } | { ok: false; message: string }> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return { ok: false, message: "" };

    if (!file.type.startsWith("image/")) {
      input.value = "";
      return { ok: false, message: t("profile.page.toast.avatarInvalidType") };
    }

    if (file.size > MAX_AVATAR_BYTES) {
      input.value = "";
      return { ok: false, message: t("profile.page.toast.avatarTooLarge") };
    }

    uploading.value = true;
    try {
      const result = await uploadService.upload(file, "customer_avatar");
      await auth.updateProfile({ avatar: result.url });
      return { ok: true };
    } catch (err) {
      const message = extractErrorMessage(err, t("profile.page.toast.avatarError"));
      return { ok: false, message };
    } finally {
      uploading.value = false;
      input.value = "";
    }
  }

  return {
    fileInputRef,
    uploading,
    openPicker,
    onFileChange,
    acceptImages: ACCEPT_IMAGES,
  };
}
