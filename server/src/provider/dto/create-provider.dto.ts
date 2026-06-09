import { IsNotEmpty, IsString } from "class-validator";

export class CreateProviderDto {

     
    @IsString()
    @IsNotEmpty()
    name: string;
    
    @IsNotEmpty()
    @IsString()
    contact: string;
    
    @IsNotEmpty()
    @IsString()
    phone: string;
    
      
    
}
