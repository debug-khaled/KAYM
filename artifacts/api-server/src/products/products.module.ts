import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller.js';
import { SummaryController } from './summary.controller.js';
import { ProductsService } from './products.service.js';

@Module({
  controllers: [ProductsController, SummaryController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
