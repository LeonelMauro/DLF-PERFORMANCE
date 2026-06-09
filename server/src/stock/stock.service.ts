import { Injectable } from '@nestjs/common';
import { CreateStockDto } from './dto/create-stock.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Stock } from './entities/stock.entity';
import { Repository } from 'typeorm';

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(Stock)
    private readonly stockRepository: Repository<Stock>

  ){}
  async create(createStockDto: CreateStockDto) {
    return 'This action adds a new stock';
  }

  async findAll() {
    const stock = await this.stockRepository.find({
      relations: ['product']
    })
    return stock;
  }

  async findOne(id: number) {
    const stock = await this.stockRepository.findOne({
      where:{id},
      relations: ['product']
    })
    return stock;
  }

  update(id: number, updateStockDto: UpdateStockDto) {
    return `This action updates a #${id} stock`;
  }

  remove(id: number) {
    return `This action removes a #${id} stock`;
  }
}
