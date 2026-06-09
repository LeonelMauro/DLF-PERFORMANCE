import { 
  IsEmail, 
  IsIn, 
  IsNotEmpty, 
  IsString, 
  MinLength, 
  Matches 
} from 'class-validator';

export class CreateUserDto {
  @IsString({ message: 'El nombre debe ser texto válido.' })
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  @Matches(/^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(\s[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)*$/, { 
    message: 'El nombre debe comenzar con mayúscula y solo puede contener letras.' 
  })
  name: string;

  @IsEmail({}, { message: 'El correo electrónico no tiene un formato válido.' })
  @IsNotEmpty({ message: 'El correo electrónico es obligatorio.' })
  email: string;

  @IsNotEmpty({ message: 'La contraseña es obligatoria.' })
  @IsString({ message: 'La contraseña debe ser texto.' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres.' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]+$/, { 
    message: 'La contraseña debe contener al menos una letra y un número.' 
  })
  password: string;

  @IsString({ message: 'El tipo de usuario debe ser texto.' })
  @IsIn(['empleado', 'admin'], { message: 'El tipo debe ser "empleado" o "admin".' })
  tipo: 'empleado' | 'admin';
}
