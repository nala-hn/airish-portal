import { defineStore } from "pinia";
import { ref } from "vue";

export const useUiStore = defineStore("ui", () => {
  const isOverlayOpen = ref(false);
  const searchOpen = ref(false);
  const searchQuery = ref("");

  function setOverlayOpen(v: boolean) {
    isOverlayOpen.value = v;
  }

  function toggleSearch() {
    searchOpen.value = !searchOpen.value;
  }

  return { isOverlayOpen, searchOpen, searchQuery, setOverlayOpen, toggleSearch };
});
