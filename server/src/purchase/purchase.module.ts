import { Module } from '@nestjs/common';
import { PurchaseService } from './purchase.service';
import { PurchaseController } from './purchase.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from 'src/product/entities/product.entity';
import { Provider } from 'src/provider/entities/provider.entity';
import { PurchaseDetail } from 'src/purchase-detail/entities/purchase-detail.entity';
import { User } from 'src/user/entities/user.entity';
import { Purchase } from './entities/purchase.entity';

@Module({
  imports:[
    TypeOrmModule.forFeature([Product,Provider,PurchaseDetail,User,Purchase])
  ],
  controllers: [PurchaseController],
  providers: [PurchaseService],
})
export class PurchaseModule {}
