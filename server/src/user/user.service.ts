import { ForbiddenException, HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Perfil } from 'src/perfil/entities/perfil.entity';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(Perfil) private perfilRepository: Repository<Perfil>,
    private jwtSvc: JwtService,
    private configService: ConfigService,
  ) {}

  async onModuleInit() {
    await this.createDefaultAdmin();
  }

  private async createDefaultAdmin() {
    const adminEmail = 'admin@gmail.com';
    const adminExists = await this.userRepository.findOne({ where: { email: adminEmail } });

    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const admin = this.userRepository.create({
        name: 'Administrador',
        email: adminEmail,
        password: hashedPassword,
        tipo: 'admin',
      });
      await this.userRepository.save(admin);
      console.log('✅ Usuario admin creado por defecto: admin@gmail.com / admin123');
    } else {
      console.log('ℹ️ Usuario admin ya existe');
    }
  }
 



  async createUser(createUserDto: CreateUserDto): Promise<User> {
    createUserDto.password = await bcrypt.hash(createUserDto.password, 10);
    const newUser = this.userRepository.create(createUserDto);
    return this.userRepository.save(newUser);
  }

  async loginUser(email: string, password: string) {
  const user = await this.userRepository.findOne({ where: { email } });
  if (!user) {
    throw new HttpException('Usuario no encontrado', HttpStatus.UNAUTHORIZED);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new HttpException('Credenciales incorrectas', HttpStatus.UNAUTHORIZED);
  }

  const payload = { 
    sub: user.id, 
    name: user.name, 
    email: user.email, 
    tipo: user.tipo 
  };

  return {
    user,
    accessToken: await this.jwtSvc.signAsync(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: this.configService.get('JWT_EXPIRATION'),
    }),
    refreshToken: await this.jwtSvc.signAsync(payload, {
      secret: this.configService.get('JWT_SECRET_REFRESH'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION'),
    }),
    message: 'Login correcto',
  };
}


    async findAll(): Promise<User[]> {
      return await this.userRepository.find({ relations: ['perfil', 'purchases'] });
    }

    async findOne(id: number): Promise<User> {
      return await this.userRepository.findOne({
        where: { id },
        relations: ['perfil', 'purchases'],
      });
    }


  async update(id: number, updateUserDto: UpdateUserDto) {
  const user = await this.userRepository.findOne({ where: { id } });
  if (!user) throw new NotFoundException('Usuario no encontrado');

  // Actualizamos solo los campos que vienen en updateUserDto
  if (updateUserDto.name) user.name = updateUserDto.name;
  if (updateUserDto.email) user.email = updateUserDto.email;
  if (updateUserDto.password) {
    user.password = await bcrypt.hash(updateUserDto.password, 10);
  }
  if (updateUserDto.tipo) user.tipo = updateUserDto.tipo;

  return await this.userRepository.save(user);
}


  async remove(id: number) {
    const user= await this.userRepository.findOne({
      where: {id}
    })
    if (!user) {
    throw new NotFoundException('Usuario no encontrado');
  }
    return this.userRepository.delete(id);
  }
}
