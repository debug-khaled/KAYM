import { Controller, Get, Query } from '@nestjs/common';
import { StoresService } from './stores.service.js';
import { ListStoresQueryParams, ListStoresResponse } from '@workspace/api-zod';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import type { z } from 'zod';

type ListStoresQuery = z.infer<typeof ListStoresQueryParams>;

@Controller('stores')
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Get()
  async findAll(
    @Query(new ZodValidationPipe(ListStoresQueryParams)) params: ListStoresQuery,
  ): Promise<unknown> {
    const stores = await this.storesService.findAll(params);
    return ListStoresResponse.parse(stores);
  }
}
