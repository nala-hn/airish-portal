export interface PaginationMeta {
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface ApiListResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta?: { pagination: PaginationMeta };
}

export interface ApiItemResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
