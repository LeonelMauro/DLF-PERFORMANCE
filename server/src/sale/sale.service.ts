import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Between } from 'typeorm';
import { Sale } from './entities/sale.entity';
import { SaleDetail } from './entities/sale-detail.entity';
import { Product } from 'src/product/entities/product.entity';
import { Stock } from 'src/stock/entities/stock.entity';
import { CreateSaleDto } from './dto/create-sale.dto';
import { User } from 'src/user/entities/user.entity';

@Injectable()
export class SaleService {
  constructor(
    @InjectRepository(Sale) private readonly saleRepository: Repository<Sale>,
    @InjectRepository(SaleDetail) private readonly saleDetailRepository: Repository<SaleDetail>,
    @InjectRepository(Product) private readonly productRepository: Repository<Product>,
    @InjectRepository(Stock) private readonly stockRepository: Repository<Stock>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  // 🔹 Crear venta (no tocamos nada)
  async createSale(data: CreateSaleDto, userId: number): Promise<Sale> {
    const { total, productos } = data;

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException(`Usuario con ID ${userId} no encontrado.`);

    return await this.dataSource.transaction(async (manager) => {
      const sale = manager.create(Sale, { total, user });
      await manager.save(sale);

      for (const item of productos) {
        const product = await manager.findOne(Product, {
          where: { id: item.productId },
          relations: ['stock'],
        });

        if (!product || !product.stock)
          throw new BadRequestException(`Producto ID ${item.productId} no encontrado.`);

        if (product.stock.quantity < item.quantity)
          throw new BadRequestException(`Stock insuficiente para ${product.name}.`);

        const saleDetail = manager.create(SaleDetail, {
          sale,
          product,
          quantity: item.quantity,
          price: product.price,
        });

        await manager.save(saleDetail);

        product.stock.quantity -= item.quantity;
        await manager.save(product.stock);
      }

      return await manager.findOne(Sale, {
        where: { id: sale.id },
        relations: ['user', 'details', 'details.product'],
      });
    });
  }

  // 🔹 NUEVO: obtener productos vendidos por usuario y rango de fechas
  async getProductsSoldByUser(userId: number, startDate?: string, endDate?: string) {
    let whereCondition: any = { user: { id: userId } };

    if (startDate && endDate) {
      whereCondition.date = Between(new Date(startDate), new Date(endDate));
    } else if (startDate) {
      whereCondition.date = Between(new Date(startDate), new Date());
    }

    const sales = await this.saleRepository.find({
      where: whereCondition,
      relations: ['details', 'details.product', 'user'],
    });

    if (sales.length === 0) {
      return { message: 'No se encontraron ventas en el período indicado.' };
    }

    // Agrupamos productos vendidos
    const productMap = new Map<string, { name: string; totalQuantity: number; totalRevenue: number }>();

    for (const sale of sales) {
      for (const detail of sale.details) {
        const key = detail.product.id.toString();
        const existing = productMap.get(key);

        if (existing) {
          existing.totalQuantity += detail.quantity;
          existing.totalRevenue += Number(detail.price) * detail.quantity;
        } else {
          productMap.set(key, {
            name: detail.product.name,
            totalQuantity: detail.quantity,
            totalRevenue: Number(detail.price) * detail.quantity,
          });
        }
      }
    }

    return {
      userId,
      startDate,
      endDate,
      productsSold: Array.from(productMap.values()),
    };
  }
}
