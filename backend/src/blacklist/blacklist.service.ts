import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThanOrEqual } from "typeorm";
import { Blacklist } from "./blacklist.entity";
import { User } from "../user/user.entity";
import { AddToBlacklistDto, LiftBlacklistDto } from "./blacklist.dto";
import { AppLogger } from "../common/app.logger";

const BLACKLIST_DURATION_DAYS = 30;
const VIOLATION_THRESHOLD = 3;

@Injectable()
export class BlacklistService {
  constructor(
    @InjectRepository(Blacklist)
    private blacklistRepository: Repository<Blacklist>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private logger: AppLogger,
  ) {
    this.logger.setContext("BlacklistService");
  }

  async isBlacklisted(userId: number): Promise<boolean> {
    const record = await this.blacklistRepository.findOne({
      where: {
        user_id: userId,
        is_active: true,
      },
    });

    if (!record) return false;

    if (record.expires_at && new Date() > record.expires_at) {
      await this.expireBlacklist(record);
      return false;
    }

    return true;
  }

  async getBlacklistRecord(userId: number): Promise<Blacklist | null> {
    return this.blacklistRepository.findOne({
      where: {
        user_id: userId,
        is_active: true,
      },
    });
  }

  async getActiveBlacklistCount(): Promise<number> {
    await this.cleanExpiredBlacklists();
    return this.blacklistRepository.count({
      where: { is_active: true },
    });
  }

  async getActiveBlacklist(): Promise<Blacklist[]> {
    await this.cleanExpiredBlacklists();
    return this.blacklistRepository.find({
      where: { is_active: true },
      order: { blacklisted_at: "DESC" },
    });
  }

  async getAllBlacklist(): Promise<Blacklist[]> {
    await this.cleanExpiredBlacklists();
    return this.blacklistRepository.find({
      order: { blacklisted_at: "DESC" },
    });
  }

  async addToBlacklist(dto: AddToBlacklistDto): Promise<Blacklist> {
    const user = await this.userRepository.findOne({ where: { id: dto.user_id } });
    if (!user) {
      throw new NotFoundException(`用户 #${dto.user_id} 不存在`);
    }

    const existingRecord = await this.getBlacklistRecord(dto.user_id);
    if (existingRecord) {
      throw new BadRequestException("该用户已在黑名单中");
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + BLACKLIST_DURATION_DAYS);

    const blacklistRecord = this.blacklistRepository.create({
      user_id: dto.user_id,
      user_name: user.name,
      reason: dto.reason,
      violation_count: dto.violation_count || VIOLATION_THRESHOLD,
      expires_at: dto.expires_at || expiresAt,
      is_active: true,
    });

    const savedRecord = await this.blacklistRepository.save(blacklistRecord);
    this.logger.log(`用户 ${user.name}(ID:${dto.user_id}) 已加入黑名单，原因: ${dto.reason}`);

    return savedRecord;
  }

  async checkAndAddToBlacklist(userId: number): Promise<Blacklist | null> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ["violations"],
    });

    if (!user) {
      throw new NotFoundException(`用户 #${userId} 不存在`);
    }

    const violationCount = user.violations.length;
    this.logger.debug(`用户 ${user.name} 当前违约次数: ${violationCount}`);

    if (violationCount >= VIOLATION_THRESHOLD) {
      const isBlacklisted = await this.isBlacklisted(userId);
      if (!isBlacklisted) {
        return this.addToBlacklist({
          user_id: userId,
          reason: `累计违约 ${violationCount} 次，超过黑名单阈值`,
          violation_count: violationCount,
        });
      }
    }

    return null;
  }

  async liftBlacklist(id: number, dto: LiftBlacklistDto): Promise<Blacklist> {
    const record = await this.blacklistRepository.findOne({ where: { id } });
    if (!record) {
      throw new NotFoundException(`黑名单记录 #${id} 不存在`);
    }

    if (!record.is_active) {
      throw new BadRequestException("该黑名单记录已失效");
    }

    record.is_active = false;
    record.lifted_by = dto.lifted_by;
    record.lifted_at = new Date();
    record.lift_reason = dto.lift_reason || "管理员手动移除";

    const savedRecord = await this.blacklistRepository.save(record);
    this.logger.log(`用户 ${record.user_name}(ID:${record.user_id}) 已从黑名单移除，原因: ${record.lift_reason}`);

    return savedRecord;
  }

  async liftBlacklistByUserId(userId: number, dto: LiftBlacklistDto): Promise<Blacklist> {
    const record = await this.getBlacklistRecord(userId);
    if (!record) {
      throw new NotFoundException(`用户 #${userId} 不在黑名单中`);
    }

    return this.liftBlacklist(record.id, dto);
  }

  private async expireBlacklist(record: Blacklist): Promise<void> {
    record.is_active = false;
    record.lift_reason = "黑名单期限已满，自动解除";
    record.lifted_at = new Date();
    await this.blacklistRepository.save(record);
    this.logger.log(`用户 ${record.user_name}(ID:${record.user_id}) 黑名单期限已满，自动解除`);
  }

  async cleanExpiredBlacklists(): Promise<number> {
    const now = new Date();
    const expiredRecords = await this.blacklistRepository.find({
      where: {
        is_active: true,
        expires_at: LessThanOrEqual(now),
      },
    });

    let cleanedCount = 0;
    for (const record of expiredRecords) {
      await this.expireBlacklist(record);
      cleanedCount++;
    }

    if (cleanedCount > 0) {
      this.logger.log(`自动清理了 ${cleanedCount} 条过期黑名单记录`);
    }

    return cleanedCount;
  }

  async getBlacklistStats() {
    const activeCount = await this.getActiveBlacklistCount();
    const activeList = await this.getActiveBlacklist();
    const totalCount = await this.blacklistRepository.count();

    return {
      active_count: activeCount,
      total_count: totalCount,
      active_list: activeList.map((item) => ({
        id: item.id,
        user_id: item.user_id,
        user_name: item.user_name,
        reason: item.reason,
        violation_count: item.violation_count,
        blacklisted_at: item.blacklisted_at,
        expires_at: item.expires_at,
        days_remaining: item.expires_at
          ? Math.ceil((item.expires_at.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
          : null,
      })),
    };
  }
}
