import { Controller, Get, Param, Query } from '@nestjs/common';
import { StatsService } from './stats.service';

@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  // Ventas por día
  @Get('sales-by-day')
  async getSalesByDay(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    if (!startDate || !endDate) return [];
    return this.statsService.getSalesByDay(startDate, endDate);
  }

  // Ventas por categoría
  @Get('sales-by-category')
  async getSalesByCategory(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    if (!startDate || !endDate) return [];
    return this.statsService.getSalesByCategory(startDate, endDate);
  }
  @Get('sales-by-week')
async getSalesByWeek(@Query('year') year: number) {
  if (!year) return [];
  return this.statsService.getSalesByWeek(year);
}

@Get('sales-by-month')
async getSalesByMonth(@Query('year') year: number) {
  if (!year) return [];
  return this.statsService.getSalesByMonth(year);
}

@Get('sales-by-product')
async getSalesByProduct(
  @Query('startDate') startDate: string,
  @Query('endDate') endDate: string,
) {
  if (!startDate || !endDate) return [];
  return this.statsService.getSalesByProduct(startDate, endDate);
}
// stats.controller.ts
@Get('sales-by-user/:id')
async getSalesByUser(
  @Param('id') id: number,
  @Query('startDate') startDate: string,
  @Query('endDate') endDate: string,
) {
  if (!startDate || !endDate) return [];
  return this.statsService.getSalesByUser(id, startDate, endDate);
}

}
