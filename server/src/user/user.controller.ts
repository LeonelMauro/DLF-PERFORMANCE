import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, HttpException, HttpStatus } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginUserDto } from './dto/LoginUserDto';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('user')
export default class UserController {
  constructor(private readonly userService: UserService) {}

  // Solo el admin autenticado puede crear usuarios
  @UseGuards(JwtAuthGuard)
  @Post('create')
  async createUser(@Body() createUserDto: CreateUserDto, @Request() req) {
    const user = req.user;

    if (user.tipo !== 'admin') {
      throw new HttpException('Solo el admin puede crear usuarios', HttpStatus.FORBIDDEN);
    }

    return this.userService.createUser(createUserDto);
  }

  @Post('login')
  login(@Body() loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;
    return this.userService.loginUser(email, password);
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(+id);
  }
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(+id, updateUserDto);
  }
  
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(+id);
  }
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    const userId = req.user?.sub;
    if (!userId) throw new HttpException('Usuario inválido', HttpStatus.UNAUTHORIZED);

    const user = await this.userService.findOne(userId);
    return user;
  }



}
