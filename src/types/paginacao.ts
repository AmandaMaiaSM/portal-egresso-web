// Envelope padrão retornado pelas listagens paginadas do backend.
export interface Paginado<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
