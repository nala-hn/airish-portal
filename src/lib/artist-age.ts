/** Parse API/DB date strings as local calendar dates (avoids UTC off-by-one for YYYY-MM-DD). */
export function parseBirthDate(value: string | Date | null | undefined): Date | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const trimmed = String(value).trim();
  const isoDate = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoDate) {
    const y = Number(isoDate[1]);
    const m = Number(isoDate[2]) - 1;
    const d = Number(isoDate[3]);
    const local = new Date(y, m, d);
    return Number.isNaN(local.getTime()) ? null : local;
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function computeArtistAge(
  birthDate: string | Date | null | undefined,
  referenceDate: Date = new Date(),
): number | null {
  const birth = parseBirthDate(birthDate);
  if (!birth) return null;

  let age = referenceDate.getFullYear() - birth.getFullYear();
  const monthDiff = referenceDate.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < birth.getDate())) {
    age--;
  }
  return age < 0 ? null : age;
}

export function resolveArtistBirthDate(
  row: Record<string, unknown>,
  camel = "birthDate",
  snake = "birth_date",
): string | null {
  const v = row[camel] ?? row[snake];
  if (v == null || v === "") return null;
  return String(v);
}

export function artistAgeFromListItem(item: {
  artistBirthDate?: string | null;
  artist_birth_date?: string | null;
  artistAge?: number | null;
}): number | null {
  const birthDate = item.artistBirthDate ?? item.artist_birth_date;
  const fromBirth = computeArtistAge(birthDate);
  if (fromBirth != null) return fromBirth;
  if (item.artistAge != null && item.artistAge > 0) return item.artistAge;
  return null;
}
