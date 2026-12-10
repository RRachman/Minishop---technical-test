export type ValidationErrors = Record<string, string[]>;

export interface ApiListResponse<T> {
  data: T[];
}

export interface ApiItemResponse<T> {
  data: T;
}
