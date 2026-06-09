import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  create(createCategoryDto: CreateCategoryDto) {
    const category = this.categoryRepository.create(createCategoryDto);
    return this.categoryRepository.save(category);
  }

  findAll() {
    return this.categoryRepository.find();
  }

  findOne(id: number) {
    return this.categoryRepository.findOneBy({ id });
  }
  async remove(id: number): Promise<void> {
      const product = await this.categoryRepository.findOne({ where: { id } });
  
      if (!product) {
        throw new NotFoundException(`Product with ID ${id} not found`);
      }
  
      await this.categoryRepository.remove(product);
    }
    async update(id: number , dto:UpdateCategoryDto){
      const categoria= await this.categoryRepository.findOne({
        where: {id}
      })
      if(!categoria){
        throw new NotFoundException('no se encontro categoria')
      }
      if (dto.categoryName !== undefined){
        categoria.categoryName =dto.categoryName
      }

      return this.categoryRepository.save(categoria);
    }
}
