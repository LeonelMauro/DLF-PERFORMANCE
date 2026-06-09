import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { SaleDetail } from "./sale-detail.entity";
import { User } from "src/user/entities/user.entity";
 @Entity()
 export class Sale {
    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn()
    date:Date;

    @Column({type: 'decimal', precision: 10,scale:2})
    total: number;

    @OneToMany(() => SaleDetail, (detail) => detail.sale, { cascade: true, eager: true })
   details: SaleDetail[];

  // 👇 Usuario que realizó la venta
  @ManyToOne(() => User, (user) => user.sales, { eager: true })
  @JoinColumn({ name: 'userId' })
  user: User;
    
 }
    