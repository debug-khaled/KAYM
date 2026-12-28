import { Controller, Get } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { GetPriceSummaryResponse } from '@workspace/api-zod';

/** Serves GET /api/summary — kept at root level to preserve the existing API contract */
@Controller('summary')
export class SummaryController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async getSummary(): Promise<unknown> {
    const summary = await this.productsService.getSummary();
    return GetPriceSummaryResponse.parse(summary);
  }
}
