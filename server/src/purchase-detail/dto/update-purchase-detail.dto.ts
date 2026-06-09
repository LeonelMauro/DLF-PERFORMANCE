import { IsOptional, IsInt, IsNumber, IsPositive, Min } from 'class-validator';

export class UpdatePurchaseDetailDto {
  @IsOptional()
  @IsInt({ message: 'El ID de la compra debe ser un número entero' })
  purchaseId?: number;

  @IsOptional()
  @IsInt({ message: 'El ID del producto debe ser un número entero' })
  productId?: number;

  @IsOptional()
  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad mínima debe ser 1' })
  quantity?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El precio debe ser numérico' })
  @IsPositive({ message: 'El precio debe ser mayor que 0' })
  price?: number;
}
