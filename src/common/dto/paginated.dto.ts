import { PaginationMeta } from '../interfaces/api-response.interface';

/** Return this from a service/controller to get a paginated response envelope. */
export class Paginated<T> {
  readonly meta: PaginationMeta;

  constructor(
    readonly items: T[],
    total: number,
    page: number,
    limit: number,
  ) {
    this.meta = { page, limit, total, totalPages: Math.ceil(total / limit) || 0 };
  }
}
