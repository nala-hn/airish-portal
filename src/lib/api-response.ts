import type { ApiItemResponse, ApiListResponse } from "@/types/api";

export function unwrapItem<T>(response: { data: ApiItemResponse<T> }): T {
  return response.data.data;
}

export function unwrapList<T>(response: { data: ApiListResponse<T> }): {
  items: T[];
  pagination?: ApiListResponse<T>["meta"] extends infer M ? M extends { pagination: infer P } ? P : undefined : undefined;
} {
  return {
    items: response.data.data,
    pagination: response.data.meta?.pagination,
  };
}

/** Non-paginated endpoints that return `{ data: T[] }`. */
export function unwrapArray<T>(response: { data: ApiItemResponse<T[]> }): T[] {
  return response.data.data;
}
