import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { UpdatePurchaseDto } from './dto/update-purchase.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Purchase } from './entities/purchase.entity';
import { Repository } from 'typeorm';
import { User } from 'src/user/entities/user.entity';
import { PurchaseDetail } from 'src/purchase-detail/entities/purchase-detail.entity';
import { Provider } from 'src/provider/entities/provider.entity';
import { Product } from 'src/product/entities/product.entity';
import { use } from 'passport';

@Injectable()
export class PurchaseService {
  constructor(
    @InjectRepository(Purchase)
    private purchaseRepository: Repository<Purchase>,

    @InjectRepository(User)
    private userRepository: Repository<User>,

    @InjectRepository(PurchaseDetail)
    private purchaseDetailRepository: Repository<PurchaseDetail>,

    @InjectRepository(Provider)
    private providerRepository: Repository<Provider>,

    @InjectRepository(Product)
    private productRepository: Repository<Product>
  

  ){}
  async create(createPurchaseDto: CreatePurchaseDto): Promise<Purchase> {
  const { providerId, userId, details } = createPurchaseDto;
  
  // ✅ Verificar que exista el proveedor
  const provider = await this.providerRepository.findOne({ where: { id: providerId } });
  if (!provider) {
    throw new NotFoundException(`No se encontró el proveedor con id ${providerId}`);
  }

  // ✅ Verificar que exista el usuario
  const user = await this.userRepository.findOne({ where: { id: userId } });
  if (!user) {
    throw new NotFoundException(`El usuario con id ${userId} no fue encontrado`);
  }

  // ✅ Crear la compra base
  const purchase = this.purchaseRepository.create({
    provider,
    user,
    date: new Date(),
  });

  // 💾 Guardar compra y obtener su ID
  return await this.purchaseRepository.save(purchase);

  }

  findAll() {
  return this.purchaseRepository.find({
     relations: ['details', 'details.product', 'provider', 'user'],
  });
}

  findOne(id: number) {
    const purchase= this.purchaseRepository.findOne({
      where: {id},
      relations: ['details', 'details.product', 'provider', 'user'],
    })
    if(!purchase){
      throw new NotFoundException('Compra no encontrada')
    }
    return purchase
  }

  async update(id: number, updatePurchaseDto: UpdatePurchaseDto) {
    console.log('DTO recibido:', updatePurchaseDto);
  const purchase = await this.purchaseRepository.findOne({
    where: { id },
    relations: ['details', 'details.product', 'provider', 'user'],
  });

  if (!purchase) {
    throw new NotFoundException('Ingreso no encontrado');
  }

  // 🟢 Actualizar proveedor si se envió
  if (updatePurchaseDto.providerId) {
    const provider = await this.providerRepository.findOne({
      where: { id: updatePurchaseDto.providerId },
    });
    if (!provider) {
      throw new NotFoundException('Proveedor no encontrado');
    }
    purchase.provider = provider;
  }

  // 🟢 Actualizar usuario si se envió
  if (updatePurchaseDto.userId) {
    const user = await this.userRepository.findOne({
      where: { id: updatePurchaseDto.userId },
    });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    purchase.user = user;
  }

  // 🟢 Actualizar fecha si se envió
  if (updatePurchaseDto.date) {
    purchase.date = new Date(updatePurchaseDto.date);
  }

  // Guardar cambios
  return await this.purchaseRepository.save(purchase);
}


  async remove(id: number) {
    const purchase=await this.purchaseRepository.findOne({
      where: {id}
    })
    if (!purchase){
      throw new NotFoundException('Ingreso no encontrado')
    }
    return await this.purchaseRepository.remove(purchase);
  }
}
