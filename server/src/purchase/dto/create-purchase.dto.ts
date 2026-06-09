import { Type } from "class-transformer";
import { IsArray, IsDateString, IsInt, IsOptional, IsString, ValidateNested } from "class-validator";
import { CreatePurchaseDetailDto } from "src/purchase-detail/dto/create-purchase-detail.dto";

export class CreatePurchaseDto {
      @IsInt
    ({ message: 'El ID del proveedor debe ser un número entero' })
    providerId: number;

    @IsInt({ message: 'El ID del usuario debe ser un número entero' })
    userId: number;

    @IsArray({ message: 'Los detalles deben ser un arreglo' })
    @ValidateNested({ each: true })
    @Type(() => CreatePurchaseDetailDto)
    details: CreatePurchaseDetailDto[];

    @IsOptional()
    @IsDateString()
    date:string;
}

