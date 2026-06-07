import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { Reservation } from "../reservation/reservation.entity";
import { Violation } from "../violation/violation.entity";
import { Blacklist } from "../blacklist/blacklist.entity";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 50, unique: true })
  username: string;

  @Column({ type: "varchar", length: 80 })
  name: string;

  @Column({ type: "varchar", length: 120 })
  email: string;

  @Column({ type: "varchar", length: 20, default: "experimenter" })
  role: string;

  @Column({ type: "tinyint", default: 1 })
  is_active: boolean;

  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updated_at: Date;

  @OneToMany(() => Reservation, (reservation) => reservation.user)
  reservations: Reservation[];

  @OneToMany(() => Violation, (violation) => violation.user)
  violations: Violation[];

  @OneToMany(() => Blacklist, (blacklist) => blacklist.user)
  blacklistRecords: Blacklist[];
}
