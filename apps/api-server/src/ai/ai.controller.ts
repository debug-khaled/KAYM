import { Controller, Post, Body } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AiService } from './ai.service.js';
import { AiQueryBody, AiQueryResponse } from '@workspace/api-zod';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import type { z } from 'zod';

type AiQueryRequest = z.infer<typeof AiQueryBody>;

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  /** Stricter rate limit for AI endpoint — 10 req/min vs 60 for general endpoints */
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @Post('query')
  async query(
    @Body(new ZodValidationPipe(AiQueryBody)) body: AiQueryRequest,
  ): Promise<unknown> {
    const result = await this.aiService.query(body);
    return AiQueryResponse.parse(result);
  }
}
