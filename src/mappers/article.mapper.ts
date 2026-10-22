import type { HomeLiterasiCard } from "@/data/mock-home";
import type { ArticleCard, ArticleDetail, ArticleListItem } from "@/types/article";

const img = (seed: string, w = 80, h = 80) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

const authorAvatars: Record<string, string> = {
  "Najjwa A.": img("najjwa", 80, 80),
  "Hallashon N.": img("hallashon", 80, 80),
  Penulis: img("penulis", 80, 80),
};

const ID_MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function resolveAuthorAvatar(authorName: string): string {
  return authorAvatars[authorName] ?? img("avatar-child-1", 80, 80);
}

export function formatArticleDate(publishedAt: string | null, locale: string): string {
  if (!publishedAt) return "";
  const d = new Date(publishedAt);
  const day = String(d.getDate()).padStart(2, "0");
  const months = locale.startsWith("id") ? ID_MONTHS : EN_MONTHS;
  const month = months[d.getMonth()] ?? "";
  return `${day} ${month} ${d.getFullYear()}`;
}

export function formatReadTime(minutes: number | null, locale: string): string {
  const value = minutes ?? 4;
  return locale.startsWith("id") ? `${value} mnt baca` : `${value} min read`;
}

function mapBaseFields(item: ArticleListItem | ArticleDetail, locale: string): ArticleCard {
  const categoryId = item.categoryId ?? ("category" in item ? item.category?.id : undefined);
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    author: item.authorName,
    authorAvatar: resolveAuthorAvatar(item.authorName),
    date: formatArticleDate(item.publishedAt, locale),
    category: item.categoryName,
    categoryId,
    readTime: formatReadTime(item.readTimeMinutes, locale),
    hasAudio: item.hasAudio,
    summary: item.summary,
    image: item.coverImageUrl,
    content: "",
    speechText: item.summary,
  };
}

export function toArticleCard(item: ArticleListItem, locale: string): ArticleCard {
  return mapBaseFields(item, locale);
}

export function toLiterasiCard(item: ArticleListItem, locale: string): HomeLiterasiCard {
  const card = mapBaseFields(item, locale);
  return {
    id: card.id,
    slug: card.slug,
    title: card.title,
    author: card.author,
    authorAvatar: card.authorAvatar ?? resolveAuthorAvatar(card.author),
    date: card.date,
    image: card.image,
    speechText: card.speechText,
  };
}

export function toDetailViewModel(detail: ArticleDetail, locale: string): ArticleCard {
  return {
    ...mapBaseFields(detail, locale),
    content: detail.content,
    speechText: detail.summary,
  };
}

export function literasiCardToArticleCard(item: HomeLiterasiCard): ArticleCard {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    author: item.author,
    authorAvatar: item.authorAvatar,
    date: item.date,
    category: "",
    readTime: "",
    hasAudio: false,
    summary: "",
    image: item.image,
    content: "",
    speechText: item.speechText,
  };
}
