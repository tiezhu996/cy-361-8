import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from "@nestjs/common";
import { BlacklistService } from "./blacklist.service";
import { Blacklist } from "./blacklist.entity";
import { AddToBlacklistDto, LiftBlacklistDto, BlacklistQueryDto } from "./blacklist.dto";

@Controller("api/blacklist")
export class BlacklistController {
  constructor(private readonly blacklistService: BlacklistService) {}

  @Get("stats")
  async getStats() {
    return this.blacklistService.getBlacklistStats();
  }

  @Get("active")
  async getActiveBlacklist(): Promise<Blacklist[]> {
    return this.blacklistService.getActiveBlacklist();
  }

  @Get()
  async getAllBlacklist(@Query() query: BlacklistQueryDto): Promise<Blacklist[]> {
    if (query.is_active !== undefined) {
      return query.is_active
        ? this.blacklistService.getActiveBlacklist()
        : this.blacklistService.getAllBlacklist();
    }
    return this.blacklistService.getAllBlacklist();
  }

  @Get("check/:userId")
  async checkBlacklist(@Param("userId") userId: number) {
    const isBlacklisted = await this.blacklistService.isBlacklisted(userId);
    const record = await this.blacklistService.getBlacklistRecord(userId);
    return {
      user_id: userId,
      is_blacklisted: isBlacklisted,
      record: record
        ? {
            id: record.id,
            reason: record.reason,
            violation_count: record.violation_count,
            blacklisted_at: record.blacklisted_at,
            expires_at: record.expires_at,
          }
        : null,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addToBlacklist(@Body() dto: AddToBlacklistDto): Promise<Blacklist> {
    return this.blacklistService.addToBlacklist(dto);
  }

  @Put(":id/lift")
  async liftBlacklist(@Param("id") id: number, @Body() dto: LiftBlacklistDto): Promise<Blacklist> {
    return this.blacklistService.liftBlacklist(id, dto);
  }

  @Put("user/:userId/lift")
  async liftBlacklistByUserId(@Param("userId") userId: number, @Body() dto: LiftBlacklistDto): Promise<Blacklist> {
    return this.blacklistService.liftBlacklistByUserId(userId, dto);
  }

  @Post("clean-expired")
  async cleanExpired() {
    const count = await this.blacklistService.cleanExpiredBlacklists();
    return { cleaned_count: count };
  }
}
