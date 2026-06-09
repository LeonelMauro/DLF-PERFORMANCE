import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Sale } from 'src/sale/entities/sale.entity';
import { Repository } from 'typeorm';
import { SaleDetail } from 'src/sale/entities/sale-detail.entity';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(Sale)
    private saleRepository : Repository <Sale>,
    
    @InjectRepository(SaleDetail)
    private saleDetailRepository: Repository<SaleDetail>,
  ){}
  // por dia
  async getSalesByDay(startDate: string, endDate: string) {
  return await this.saleRepository
    .createQueryBuilder('sale')
    .select("DATE(sale.date)", "date")
    .addSelect("SUM(sale.total)", "total")
    .where("sale.date BETWEEN :startDate AND :endDate", { startDate, endDate })
    .groupBy("DATE(sale.date)")
    .orderBy("DATE(sale.date)", "ASC")
    .getRawMany();
}
// por categorias
async getSalesByCategory(startDate: string, endDate: string) {
  return await this.saleDetailRepository
    .createQueryBuilder('detail')
    .leftJoin('detail.product', 'product')
    .leftJoin('product.category', 'category')
    .leftJoin('detail.sale', 'sale') // 🔹 aquí unimos la tabla sale
    .select('category.categoryName', 'category')
    .addSelect('SUM(detail.quantity * detail.price)', 'total')
    .where('sale.date BETWEEN :startDate AND :endDate', { startDate, endDate })
    .groupBy('category.categoryName')
    .getRawMany();
}
// por semana
async getSalesByWeek(year: number) {
  return await this.saleRepository
    .createQueryBuilder('sale')
    .select("DATE_TRUNC('week', sale.date)", "week")
    .addSelect("SUM(sale.total)", "total")
    .where("EXTRACT(YEAR FROM sale.date) = :year", { year })
    .groupBy("DATE_TRUNC('week', sale.date)")
    .orderBy("DATE_TRUNC('week', sale.date)", "ASC")
    .getRawMany();
}

//por mes
async getSalesByMonth(year: number) {
  return await this.saleRepository
    .createQueryBuilder('sale')
    .select("DATE_TRUNC('month', sale.date)", "month")
    .addSelect("SUM(sale.total)", "total")
    .where("EXTRACT(YEAR FROM sale.date) = :year", { year })
    .groupBy("DATE_TRUNC('month', sale.date)")
    .orderBy("DATE_TRUNC('month', sale.date)", "ASC")
    .getRawMany();
}
// por producto
async getSalesByProduct(startDate: string, endDate: string) {
  return await this.saleDetailRepository
    .createQueryBuilder('detail')
    .leftJoin('detail.product', 'product')
    .leftJoin('detail.sale', 'sale')
    .select('product.name', 'product')
    .addSelect('SUM(detail.quantity)', 'quantity') // cantidad total vendida
    .addSelect('SUM(detail.quantity * detail.price)', 'total') // monto total vendido
    .where('sale.date BETWEEN :startDate AND :endDate', { startDate, endDate })
    .groupBy('product.name')
    .orderBy('total', 'DESC')
    .getRawMany();
}
// stats.service.ts
// stats.service.ts
async getSalesByUser(userId: number, startDate: string, endDate: string) {
  return await this.saleDetailRepository
    .createQueryBuilder('detail')
    .leftJoin('detail.sale', 'sale')
    .leftJoin('sale.user', 'user')
    .leftJoin('detail.product', 'product')
    .select('sale.id', 'saleId')
    .addSelect('sale.date', 'date')
    .addSelect('product.name', 'product')
    .addSelect('SUM(detail.quantity)', 'quantity')
    .addSelect('SUM(detail.quantity * detail.price)', 'total')
    .where('user.id = :userId', { userId })
    .andWhere('sale.date BETWEEN :startDate AND :endDate', { startDate, endDate })
    .groupBy('sale.id')
    .addGroupBy('sale.date')
    .addGroupBy('product.name')
    .orderBy('sale.date', 'ASC')
    .getRawMany();
}




}
