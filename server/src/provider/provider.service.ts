import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProviderDto } from './dto/create-provider.dto';
import { UpdateProviderDto } from './dto/update-provider.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Provider } from './entities/provider.entity';
import { Repository } from 'typeorm';
import { NotFoundError } from 'rxjs';


@Injectable()
export class ProviderService {
  constructor(
    @InjectRepository(Provider)
    private readonly repositoryProvider : Repository<Provider>
  ){}
  async create(dto: CreateProviderDto) {
    const provider = this.repositoryProvider.create(dto);
    return await this.repositoryProvider.save(provider)
    
  }

  findAll() {
    return this.repositoryProvider.find();
  }

  findOne(id: number) {
    return this.repositoryProvider.findOneBy({id});
  }

  async update(id: number, dto: UpdateProviderDto) {
    const provider = await this.repositoryProvider.findOne({where: {id}});
    if(!provider){
      throw new NotFoundException(`Proveedor con ID${id} no encontrado`)
    }
    if( dto.name !== undefined){
      provider.name =dto.name
    }
    if (dto.contact !== undefined){
      provider.contact= dto.contact
    }
    if(dto.phone !== undefined){
      provider.phone= dto.phone
    }

    return await this.repositoryProvider.save(provider)
  }

  async remove(id: number) : Promise<void> {
    const provider = await this.repositoryProvider.findOne({where:{id}});

    if (!provider){
      throw new NotFoundException(`Proveedor no encontrado ${id}`);
    }
    await this.repositoryProvider.remove(provider)
  }
}
