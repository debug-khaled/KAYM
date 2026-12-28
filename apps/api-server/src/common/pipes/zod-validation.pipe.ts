import { PipeTransform, BadRequestException } from '@nestjs/common';
import type { z } from 'zod';

/**
 * Validates and transforms request data against a Zod schema.
 *
 * Usage:
 *   @Query(new ZodValidationPipe(MyQuerySchema)) params: MyQuery
 *   @Body(new ZodValidationPipe(MyBodySchema)) body: MyBody
 */
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: z.ZodTypeAny) {}

  transform(value: unknown): unknown {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const messages = result.error.issues
        .map((i) =>
          i.path.length ? `${i.path.join('.')}: ${i.message}` : i.message,
        )
        .join('; ');
      throw new BadRequestException(`Validation failed: ${messages}`);
    }
    return result.data;
  }
}
