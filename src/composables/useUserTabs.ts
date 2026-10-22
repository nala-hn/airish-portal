import { ref } from "vue";

export type UserTabId = "rented" | "favorite" | "profile" | "collabs";

export const userTabs = [
  { id: "rented" as const, labelKey: "profile.tabs.rented", icon: "ri-image-circle-line", target: "tabRented" },
  { id: "favorite" as const, labelKey: "profile.tabs.favorite", icon: "ri-heart-3-line", target: "tabFavorite" },
  { id: "profile" as const, labelKey: "profile.tabs.profile", icon: "ri-user-3-line", target: "tabProfile" },
  { id: "collabs" as const, labelKey: "profile.tabs.collabs", icon: "ri-shake-hands-line", target: "tabCollabs" },
];

export function useUserTabs(initial: UserTabId = "rented") {
  const activeTab = ref<UserTabId>(initial);

  function setTab(id: UserTabId) {
    activeTab.value = id;
  }

  return { activeTab, setTab, userTabs };
}
