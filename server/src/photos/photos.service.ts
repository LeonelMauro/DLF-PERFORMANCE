import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { UpdatePhotoDto } from './dto/update-photo.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Photo } from './entities/photo.entity';
import { Repository } from 'typeorm';
import { Product } from 'src/product/entities/product.entity';

@Injectable()
export class PhotosService {
  constructor(
    @InjectRepository(Photo)
    private repositoryPhoto : Repository<Photo>,

    @InjectRepository(Product)
    private repositoryProduct : Repository<Product>
  ){}
  async create(productId: number , files : Express.Multer.File []) {
    const product = await this.repositoryProduct.findOne({where: {id: productId}})

    if (!product){
      throw new NotFoundException('Producto no escontrado')
    }
    const photo = files.map(file =>
       this.repositoryPhoto.create({
        url:`/photos/uploads/${file.filename}`,
      product,
      })
    )
    return this.repositoryPhoto.save(photo);
  }

  findAll() {
    return `This action returns all photos`;
  }

  findOne(id: number) {
    return `This action returns a #${id} photo`;
  }

  update(id: number, updatePhotoDto: UpdatePhotoDto) {
    return `This action updates a #${id} photo`;
  };

  async remove(id: number): Promise<void>  {
    const photo= await this.repositoryPhoto.findOne({where:{id}});

    if(!photo){
      throw new NotFoundException(`No se encuentra ${id} de foto`)
    }
    await this.repositoryPhoto.remove(photo)

  }
};
