import { Purchase } from 'src/purchase/entities/purchase.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity()
export class Provider {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  contact: string;

  @Column({ nullable: true })
  phone: string;

  @OneToMany(() => Purchase, (purchase) => purchase.provider)
  purchases: Purchase[];
}
