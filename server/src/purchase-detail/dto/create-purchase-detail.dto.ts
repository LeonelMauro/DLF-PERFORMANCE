import { IsInt, IsNumber, Min, IsPositive } from 'class-validator';

export class CreatePurchaseDetailDto {
  @IsInt({ message: 'El ID del compra debe ser un número entero' })
  purchaseId: number;

  @IsInt({ message: 'El ID del producto debe ser un número entero' })
  productId: number;

  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad mínima debe ser 1' })
  quantity: number;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El precio debe ser numérico' })
  @IsPositive({ message: 'El precio debe ser mayor que 0' })
  price: number;
}
