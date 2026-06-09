import { Provider } from 'src/provider/entities/provider.entity';
import { PurchaseDetail } from 'src/purchase-detail/entities/purchase-detail.entity';
import { User } from 'src/user/entities/user.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';

@Entity()
export class Purchase {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  date: Date;

  @ManyToOne(() => Provider, (provider) => provider.purchases)
  provider: Provider;

  @ManyToOne(() => User, (user) => user.purchases)
  user: User; // quién registró la compra

  @OneToMany(() => PurchaseDetail, (detail) => detail.purchase, { cascade: true })
  details: PurchaseDetail[];
}
