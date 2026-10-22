import { computed, type MaybeRefOrGetter, toValue } from "vue";
import { computeArtistAge } from "@/lib/artist-age";

export function useArtistAge(birthDate: MaybeRefOrGetter<string | Date | null | undefined>) {
  const age = computed(() => computeArtistAge(toValue(birthDate)));
  return { age };
}
