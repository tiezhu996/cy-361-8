import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToOne, JoinColumn } from "typeorm";
import { User } from "../user/user.entity";
import { Violation } from "../violation/violation.entity";

@Entity("reservations")
export class Reservation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  user_id: number;

  @Column({ type: "int" })
  equipment_id: number;

  @Column({ type: "varchar", length: 120 })
  equipment_name: string;

  @Column({ type: "datetime" })
  start_time: Date;

  @Column({ type: "datetime" })
  end_time: Date;

  @Column({ type: "varchar", length: 30, default: "pending" })
  status: string;

  @Column({ type: "datetime", nullable: true })
  check_in_time: Date | null;

  @Column({ type: "datetime", nullable: true })
  check_out_time: Date | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  qr_code: string | null;

  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updated_at: Date;

  @ManyToOne(() => User, (user) => user.reservations)
  @JoinColumn({ name: "user_id" })
  user: User;

  @OneToOne(() => Violation, (violation) => violation.reservation)
  violation: Violation;
}
