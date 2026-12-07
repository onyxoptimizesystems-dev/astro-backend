import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';
import { ApiSuccessResponse } from '../interfaces/api-response.interface';
import { Paginated } from '../dto/paginated.dto';

/**
 * Wraps every successful response as { success, data, meta?, timestamp }.
 * A handler returning Paginated<T> gets its items in `data` and paging in `meta`.
 * Files (StreamableFile, e.g. a PDF) are sent as they are.
 */
@Injectable()
export class TransformResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiSuccessResponse<unknown> | StreamableFile
> {
  intercept(
    _ctx: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<unknown> | StreamableFile> {
    return next.handle().pipe(
      map((result) => {
        if (result instanceof StreamableFile) return result;
        const timestamp = new Date().toISOString();
        if (result instanceof Paginated) {
          return { success: true, data: result.items, meta: result.meta, timestamp };
        }
        return { success: true, data: result ?? null, timestamp };
      }),
    );
  }
}
