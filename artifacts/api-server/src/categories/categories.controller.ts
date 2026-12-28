import { Controller, Get } from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import { ListCategoriesResponse } from '@workspace/api-zod';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  async findAll(): Promise<unknown> {
    const categories = await this.categoriesService.findAll();
    return ListCategoriesResponse.parse(categories);
  }
}
