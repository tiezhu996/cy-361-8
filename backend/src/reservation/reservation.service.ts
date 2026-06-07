import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between, Not } from "typeorm";
import { Reservation } from "./reservation.entity";
import { CreateReservationDto, UpdateReservationDto, ReservationQueryDto } from "./reservation.dto";
import { BlacklistService } from "../blacklist/blacklist.service";
import { ViolationService } from "../violation/violation.service";
import { AppLogger } from "../common/app.logger";

@Injectable()
export class ReservationService {
  constructor(
    @InjectRepository(Reservation)
    private reservationRepository: Repository<Reservation>,
    private blacklistService: BlacklistService,
    private violationService: ViolationService,
    private logger: AppLogger,
  ) {
    this.logger.setContext("ReservationService");
  }

  async findAll(query?: ReservationQueryDto): Promise<Reservation[]> {
    const where: any = {};
    if (query?.user_id) where.user_id = query.user_id;
    if (query?.equipment_id) where.equipment_id = query.equipment_id;
    if (query?.status) where.status = query.status;

    return this.reservationRepository.find({
      where,
      order: { created_at: "DESC" },
      relations: ["user"],
    });
  }

  async findOne(id: number): Promise<Reservation> {
    const reservation = await this.reservationRepository.findOne({
      where: { id },
      relations: ["user", "violation"],
    });
    if (!reservation) {
      throw new NotFoundException(`预约 #${id} 不存在`);
    }
    return reservation;
  }

  async findByUserId(userId: number): Promise<Reservation[]> {
    return this.reservationRepository.find({
      where: { user_id: userId },
      order: { created_at: "DESC" },
    });
  }

  async create(dto: CreateReservationDto): Promise<Reservation> {
    const isBlacklisted = await this.blacklistService.isBlacklisted(dto.user_id);
    if (isBlacklisted) {
      const blacklistRecord = await this.blacklistService.getBlacklistRecord(dto.user_id);
      const daysRemaining = blacklistRecord?.expires_at
        ? Math.ceil((blacklistRecord.expires_at.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
        : null;

      this.logger.warn(
        `黑名单用户 #${dto.user_id} 尝试发起预约，已被拦截`,
      );

      throw new ForbiddenException({
        message: "您已被列入黑名单，无法发起新预约",
        reason: blacklistRecord?.reason,
        violation_count: blacklistRecord?.violation_count,
        days_remaining: daysRemaining,
        expires_at: blacklistRecord?.expires_at,
      });
    }

    const hasConflict = await this.checkTimeConflict(
      dto.equipment_id,
      new Date(dto.start_time),
      new Date(dto.end_time),
    );
    if (hasConflict) {
      throw new BadRequestException("该时段已被预约，请选择其他时段");
    }

    const reservation = this.reservationRepository.create({
      ...dto,
      status: "confirmed",
      qr_code: this.generateQrCode(),
    });

    const savedReservation = await this.reservationRepository.save(reservation);
    this.logger.log(
      `用户 #${dto.user_id} 成功预约设备 #${dto.equipment_id}，时间: ${dto.start_time} - ${dto.end_time}`,
    );

    return savedReservation;
  }

  async update(id: number, dto: UpdateReservationDto): Promise<Reservation> {
    const reservation = await this.findOne(id);
    Object.assign(reservation, dto);
    return this.reservationRepository.save(reservation);
  }

  async checkIn(id: number): Promise<Reservation> {
    const reservation = await this.findOne(id);
    if (reservation.status !== "confirmed") {
      throw new BadRequestException("该预约状态不允许签到");
    }

    const now = new Date();
    const startTime = new Date(reservation.start_time);
    const gracePeriod = 15 * 60 * 1000;

    if (now.getTime() > startTime.getTime() + gracePeriod) {
      reservation.status = "violation";
      await this.reservationRepository.save(reservation);

      await this.violationService.create({
        user_id: reservation.user_id,
        reservation_id: reservation.id,
        violation_type: "late_check_in",
        description: `预约开始时间 ${reservation.start_time}，实际签到时间 ${now}，超时 ${Math.round((now.getTime() - startTime.getTime()) / 60000)} 分钟`,
      });

      this.logger.warn(
        `用户 #${reservation.user_id} 签到超时，已标记违约`,
      );

      throw new BadRequestException("签到超时，已记为违约");
    }

    reservation.check_in_time = now;
    reservation.status = "in_use";

    return this.reservationRepository.save(reservation);
  }

  async checkOut(id: number): Promise<Reservation> {
    const reservation = await this.findOne(id);
    if (reservation.status !== "in_use") {
      throw new BadRequestException("该预约状态不允许签退");
    }

    reservation.check_out_time = new Date();
    reservation.status = "completed";

    return this.reservationRepository.save(reservation);
  }

  async cancel(id: number): Promise<Reservation> {
    const reservation = await this.findOne(id);
    if (["completed", "cancelled", "violation"].includes(reservation.status)) {
      throw new BadRequestException("该预约无法取消");
    }

    reservation.status = "cancelled";
    return this.reservationRepository.save(reservation);
  }

  async markNoShow(id: number): Promise<Reservation> {
    const reservation = await this.findOne(id);
    if (reservation.status !== "confirmed") {
      throw new BadRequestException("该预约状态无法标记为未到");
    }

    reservation.status = "violation";

    await this.violationService.create({
      user_id: reservation.user_id,
      reservation_id: reservation.id,
      violation_type: "no_show",
      description: "预约未签到，设备自动释放",
    });

    this.logger.warn(
      `用户 #${reservation.user_id} 预约 #${id} 未到，已标记违约并释放设备`,
    );

    return this.reservationRepository.save(reservation);
  }

  private async checkTimeConflict(
    equipmentId: number,
    startTime: Date,
    endTime: Date,
    excludeId?: number,
  ): Promise<boolean> {
    const where: any = {
      equipment_id: equipmentId,
      status: Not("cancelled"),
      start_time: Between(startTime, endTime),
    };

    if (excludeId) {
      where.id = Not(excludeId);
    }

    const conflictingReservations = await this.reservationRepository.find({ where });
    return conflictingReservations.length > 0;
  }

  private generateQrCode(): string {
    return `QR-${Date.now()}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
  }
}
