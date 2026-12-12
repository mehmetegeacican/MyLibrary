import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity({ name: 'User' })
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    username: string;

    @Column()
    password: string;

    @Column({ type: 'text', default: 'secondary' })
    theme_color: string;

    @Column({ name: 'image_path', nullable: true })
    imagePath: string;

    @Column({ name: 'plan', default: 'free' })
    plan: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    @Column({ nullable: true, unique: true })
    stripeCustomerId: string;

    @Column({ nullable: true })
    subscriptionId: string;

}
