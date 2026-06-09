import { Module } from '@nestjs/common';
import { PurchaseDetailService } from './purchase-detail.service';
import { PurchaseDetailController } from './purchase-detail.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PurchaseDetail } from './entities/purchase-detail.entity';
import { Product } from 'src/product/entities/product.entity';
import { Purchase } from 'src/purchase/entities/purchase.entity';

@Module({
  imports:[
    TypeOrmModule.forFeature([PurchaseDetail,Product,Purchase]),
  ],
  controllers: [PurchaseDetailController],
  providers: [PurchaseDetailService],
})
export class PurchaseDetailModule {}
