import { Module } from '@nestjs/common';
import { StatsService } from './stats.service';
import { StatsController } from './stats.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sale } from 'src/sale/entities/sale.entity';
import { SaleDetail } from 'src/sale/entities/sale-detail.entity';

@Module({
  imports: [
      TypeOrmModule.forFeature([Sale, SaleDetail])  ],
  controllers: [StatsController],
  providers: [StatsService],
})
export class StatsModule {}
