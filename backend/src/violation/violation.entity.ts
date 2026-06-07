import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToOne, JoinColumn } from "typeorm";
import { User } from "../user/user.entity";
import { Reservation } from "../reservation/reservation.entity";

@Entity("violations")
export class Violation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  user_id: number;

  @Column({ type: "int" })
  reservation_id: number;

  @Column({ type: "varchar", length: 50 })
  violation_type: string;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;

  @ManyToOne(() => User, (user) => user.violations)
  @JoinColumn({ name: "user_id" })
  user: User;

  @OneToOne(() => Reservation, (reservation) => reservation.violation)
  @JoinColumn({ name: "reservation_id" })
  reservation: Reservation;
}
