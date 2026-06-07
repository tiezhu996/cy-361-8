import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Violation } from "./violation.entity";
import { CreateViolationDto, ViolationQueryDto } from "./violation.dto";
import { BlacklistService } from "../blacklist/blacklist.service";
import { AppLogger } from "../common/app.logger";

@Injectable()
export class ViolationService {
  constructor(
    @InjectRepository(Violation)
    private violationRepository: Repository<Violation>,
    private blacklistService: BlacklistService,
    private logger: AppLogger,
  ) {
    this.logger.setContext("ViolationService");
  }

  async findAll(query?: ViolationQueryDto): Promise<Violation[]> {
    const where: any = {};
    if (query?.user_id) {
      where.user_id = query.user_id;
    }

    return this.violationRepository.find({
      where,
      order: { created_at: "DESC" },
      relations: ["user", "reservation"],
    });
  }

  async findOne(id: number): Promise<Violation> {
    const violation = await this.violationRepository.findOne({
      where: { id },
      relations: ["user", "reservation"],
    });
    if (!violation) {
      throw new NotFoundException(`违约记录 #${id} 不存在`);
    }
    return violation;
  }

  async findByUserId(userId: number): Promise<Violation[]> {
    return this.violationRepository.find({
      where: { user_id: userId },
      order: { created_at: "DESC" },
      relations: ["reservation"],
    });
  }

  async getViolationCount(userId: number): Promise<number> {
    return this.violationRepository.count({
      where: { user_id: userId },
    });
  }

  async create(dto: CreateViolationDto): Promise<Violation> {
    const violation = this.violationRepository.create(dto);
    const savedViolation = await this.violationRepository.save(violation);

    this.logger.log(
      `用户 #${dto.user_id} 新增违约记录，类型: ${dto.violation_type}`,
    );

    const blacklistRecord = await this.blacklistService.checkAndAddToBlacklist(dto.user_id);
    if (blacklistRecord) {
      this.logger.log(
        `用户 #${dto.user_id} 因违约次数达到阈值已自动加入黑名单`,
      );
    }

    return savedViolation;
  }

  async remove(id: number): Promise<void> {
    const result = await this.violationRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`违约记录 #${id} 不存在`);
    }
  }
}
