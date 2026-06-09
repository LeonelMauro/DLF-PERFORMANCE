import { Module } from '@nestjs/common';
import { PhotosService } from './photos.service';
import { PhotosController } from './photos.controller';
import { Product } from 'src/product/entities/product.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import {Photo} from './entities/photo.entity'

@Module({
  imports: [TypeOrmModule.forFeature([Photo, Product])],
  controllers: [PhotosController],
  providers: [PhotosService],
  exports: [TypeOrmModule],
})
export class PhotosModule {}
