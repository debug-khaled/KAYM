import { Controller, Post, Body } from '@nestjs/common';
import { CompareService } from './compare.service.js';
import { CompareProductsBody, CompareProductsResponse } from '@workspace/api-zod';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import type { z } from 'zod';

type CompareBody = z.infer<typeof CompareProductsBody>;

@Controller('compare')
export class CompareController {
  constructor(private readonly compareService: CompareService) {}

  @Post()
  async compare(
    @Body(new ZodValidationPipe(CompareProductsBody)) body: CompareBody,
  ): Promise<unknown> {
    const result = await this.compareService.compare(body);
    return CompareProductsResponse.parse(result);
  }
}
