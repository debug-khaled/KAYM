import { Controller, Get, Query } from '@nestjs/common';
import { BuildsService } from './builds.service.js';
import { ListBuildsQueryParams, ListBuildsResponse } from '@workspace/api-zod';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import type { z } from 'zod';

type ListBuildsQuery = z.infer<typeof ListBuildsQueryParams>;

@Controller('builds')
export class BuildsController {
  constructor(private readonly buildsService: BuildsService) {}

  @Get()
  async findAll(
    @Query(new ZodValidationPipe(ListBuildsQueryParams)) params: ListBuildsQuery,
  ): Promise<unknown> {
    const builds = await this.buildsService.findAll(params);
    return ListBuildsResponse.parse(builds);
  }
}
