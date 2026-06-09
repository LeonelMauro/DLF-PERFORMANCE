import { Controller, Post, Body, Req, UseGuards, Get, Param, Query } from '@nestjs/common';
import { SaleService } from './sale.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { JwtAuthGuard } from 'src/user/jwt-auth.guard';

@Controller('sale')
export class SaleController {
  constructor(private readonly saleService: SaleService) {}

  @UseGuards(JwtAuthGuard)
  @Post('createSale')
  async createSale(@Body() createSaleDto: CreateSaleDto, @Req() req) {
    const userId = req.user.id;
    return this.saleService.createSale(createSaleDto, userId);
  }

  // 📊 Nuevo endpoint para estadísticas
  @UseGuards(JwtAuthGuard)
  @Get('user/:userId')
  async getProductsSoldByUser(
    @Param('userId') userId: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.saleService.getProductsSoldByUser(userId, startDate, endDate);
  }
}
