export type ArticleFilterKey = "all" | string;

export interface ArticleCategory {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  sortOrder: number;
}

export interface ArticleListItem {
  id: string;
  slug: string;
  title: string;
  authorName: string;
  categoryId: string;
  categoryName: string;
  coverImageUrl: string;
  summary: string;
  readTimeMinutes: number | null;
  hasAudio: boolean;
  publishedAt: string | null;
}

export interface ArticleDetail extends ArticleListItem {
  content: string;
  audioUrl: string | null;
  category: {
    id: string;
    name: string;
  };
}

/** UI view model — mirrors mock `Article` shape for existing components. */
export interface ArticleCard {
  id: string;
  slug: string;
  title: string;
  author: string;
  authorAvatar?: string;
  date: string;
  category: string;
  categoryId?: string;
  readTime: string;
  hasAudio: boolean;
  summary: string;
  image: string;
  content: string;
  speechText: string;
}
