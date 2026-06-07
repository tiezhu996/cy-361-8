import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { User } from "../user/user.entity";

@Entity("blacklist")
export class Blacklist {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int", unique: true })
  user_id: number;

  @Column({ type: "varchar", length: 80 })
  user_name: string;

  @Column({ type: "varchar", length: 255 })
  reason: string;

  @Column({ type: "int", default: 3 })
  violation_count: number;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  blacklisted_at: Date;

  @Column({ type: "timestamp", nullable: true })
  expires_at: Date | null;

  @Column({ type: "tinyint", default: 1 })
  is_active: boolean;

  @Column({ type: "int", nullable: true })
  lifted_by: number | null;

  @Column({ type: "timestamp", nullable: true })
  lifted_at: Date | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  lift_reason: string | null;

  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updated_at: Date;

  @ManyToOne(() => User, (user) => user.blacklistRecords)
  @JoinColumn({ name: "user_id" })
  user: User;
}
