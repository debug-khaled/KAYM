import { Controller, Get, Query } from '@nestjs/common';
import { DealsService } from './deals.service.js';
import { GetDealsQueryParams, GetDealsResponse } from '@workspace/api-zod';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import type { z } from 'zod';

type GetDealsQuery = z.infer<typeof GetDealsQueryParams>;

@Controller('deals')
export class DealsController {
  constructor(private readonly dealsService: DealsService) {}

  @Get()
  async findAll(
    @Query(new ZodValidationPipe(GetDealsQueryParams)) params: GetDealsQuery,
  ): Promise<unknown> {
    const deals = await this.dealsService.findAll(params);
    return GetDealsResponse.parse(deals);
  }
}
