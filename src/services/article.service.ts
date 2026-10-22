import { apiClient } from "@/lib/api-client";
import type { ArticleCategory, ArticleDetail, ArticleListItem } from "@/types/article";

export interface ArticleListParams {
  page?: number;
  limit?: number;
  search?: string;
  sort_by?: string;
  sort_order?: "asc" | "desc";
  category_id?: string;
}

export const articleService = {
  list: (params?: ArticleListParams) => apiClient.get("/articles", { params }),
  getBySlug: (slug: string) => apiClient.get(`/articles/${slug}`),
  listCategories: () => apiClient.get("/article-categories"),
  listByIds: (ids: string[]) =>
    apiClient.get("/articles/by-ids", { params: { ids: ids.join(",") } }),
};

export type { ArticleListItem, ArticleDetail, ArticleCategory };
