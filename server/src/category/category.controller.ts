import { Controller, Get, Post, Body, Param, Delete, UseGuards, Patch } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { JwtAuthGuard } from 'src/user/jwt-auth.guard';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}
  
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @Get()
  findAll() {
    return this.categoryService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoryService.findOne(+id);
  }
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
    async update(@Param('id') id: string,@Body() dto: UpdateCategoryDto){
      return this.categoryService.update(+id, dto)
    }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
    async remove(@Param('id') id: number) {
      return this.categoryService.remove(id);
    }
}
