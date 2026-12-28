import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import {
  SearchProductsQueryParams,
  SearchProductsResponse,
  GetTrendingProductsQueryParams,
  GetTrendingProductsResponse,
  GetProductResponse,
} from '@workspace/api-zod';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import type { z } from 'zod';

type SearchParams = z.infer<typeof SearchProductsQueryParams>;
type TrendingParams = z.infer<typeof GetTrendingProductsQueryParams>;

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('search')
  async search(
    @Query(new ZodValidationPipe(SearchProductsQueryParams)) params: SearchParams,
  ): Promise<unknown> {
    const result = await this.productsService.search(params);
    return SearchProductsResponse.parse(result);
  }

  @Get('trending')
  async trending(
    @Query(new ZodValidationPipe(GetTrendingProductsQueryParams)) params: TrendingParams,
  ): Promise<unknown> {
    const products = await this.productsService.trending(params);
    return GetTrendingProductsResponse.parse(products);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<unknown> {
    const result = await this.productsService.findById(id);
    return GetProductResponse.parse(result);
  }
}
