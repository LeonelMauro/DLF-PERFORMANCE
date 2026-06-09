import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePurchaseDetailDto } from './dto/create-purchase-detail.dto';
import { UpdatePurchaseDetailDto } from './dto/update-purchase-detail.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from 'src/product/entities/product.entity';
import { Purchase } from 'src/purchase/entities/purchase.entity';
import { PurchaseDetail } from './entities/purchase-detail.entity';

@Injectable()
export class PurchaseDetailService {
  constructor(

    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(Purchase)
    private readonly purchaseRepository: Repository<Purchase>,

    @InjectRepository(PurchaseDetail)
    private readonly purchaseDetailsRepository: Repository<PurchaseDetail>
  ){}
   async create(dto: CreatePurchaseDetailDto) {
    console.log('📩 DTO recibido:', dto);
    const { quantity,price,purchaseId,productId}= dto;

    const purchase= await this.purchaseRepository.findOne({
      where: {id: dto.purchaseId}
    })
    if (!purchase){
      throw new NotFoundException('No sé encontro la compra')
    }

    const product= await this.productRepository.findOne({
      where: {id : dto.productId}
    })

    if(!product){
      throw new NotFoundException('No se encontro el producto')
    }

    const detail= await this.purchaseDetailsRepository.create({
      product,
      purchase,
      quantity,
      price
    });

    return await this.purchaseDetailsRepository.save(detail)
    
  }

  findAll() {
    return `This action returns all purchaseDetail`;
  }

  findOne(id: number) {
    return `This action returns a #${id} purchaseDetail`;
  }

  async update(id: number, updatePurchaseDetailDto: UpdatePurchaseDetailDto) {
    console.log('DTO recibido:', updatePurchaseDetailDto);
    const purchaseDetail= await this.purchaseDetailsRepository.findOne({
      where: {id},
      relations: ['product','purchase']
    })
    if(! purchaseDetail){
      throw new NotFoundException('No se encontraton los detalles ')
    }
    
    if(updatePurchaseDetailDto.quantity !== undefined){
      purchaseDetail.quantity =updatePurchaseDetailDto.quantity
    }

    if(updatePurchaseDetailDto.price !== undefined){
      purchaseDetail.price = updatePurchaseDetailDto.price
    }
    
    return await this.purchaseDetailsRepository.save(purchaseDetail);
  }

  remove(id: number) {
    return `This action removes a #${id} purchaseDetail`;
  }
}
