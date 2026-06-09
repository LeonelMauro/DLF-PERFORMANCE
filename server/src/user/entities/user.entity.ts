import { Perfil } from "src/perfil/entities/perfil.entity";
import { Purchase } from "src/purchase/entities/purchase.entity";
import { Sale } from "src/sale/entities/sale.entity";
import { Column, Entity, JoinColumn,  OneToMany,  OneToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class User {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column({unique: true})
    email: string;

    @Column()
    password: string;

    @Column({default: true})
    isActive: boolean;

    @Column({type:'timestamp',default: () => 'CURRENT_TIMESTAMP'})
    createAt: Date;

    @Column({type:'enum',enum:['empleado', 'admin']} )
    tipo: 'empleado'| 'admin'
    

    @OneToOne(() =>Perfil,)
    @JoinColumn()
    perfil: Perfil;

    @OneToMany(() => Purchase, purchase => purchase.user)
    purchases: Purchase[];

     // 👇 Nueva relación inversa con las ventas
    @OneToMany(() => Sale, (sale) => sale.user)
    sales: Sale[];
   
};
