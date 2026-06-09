import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { PerfilModule } from './perfil/perfil.module';
import { CategoryModule } from './category/category.module';
import { ProductModule } from './product/product.module';
import { TaskModule } from './task/task.module';
import { StockModule } from './stock/stock.module';
import { PhotosModule } from './photos/photos.module';
import { FacturaModule } from './factura/factura.module';
import { SaleModule } from './sale/sale.module';
import { StatsModule } from './stats/stats.module';
import { ProviderModule } from './provider/provider.module';
import { PurchaseModule } from './purchase/purchase.module';
import { PurchaseDetailModule } from './purchase-detail/purchase-detail.module';

@Module({
  imports: [
    // 👇 Conexión directa a PostgreSQL sin .env
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'leonel',
      password: '1234',
      database: 'NestJs',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
      autoLoadEntities: true,
    }),

    // 👇 Tus módulos de la aplicación
    UserModule,
    PerfilModule,
    CategoryModule,
    ProductModule,
    TaskModule,
    StockModule,
    PhotosModule,
    FacturaModule,
    SaleModule,
    StatsModule,
    ProviderModule,
    PurchaseModule,
    PurchaseDetailModule,
  ],
})
export class AppModule {}
