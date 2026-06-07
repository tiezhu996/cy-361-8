import { Controller, Get, Post, Delete, Body, Param, Query, HttpCode, HttpStatus } from "@nestjs/common";
import { ViolationService } from "./violation.service";
import { Violation } from "./violation.entity";
import { CreateViolationDto, ViolationQueryDto } from "./violation.dto";

@Controller("api/violations")
export class ViolationController {
  constructor(private readonly violationService: ViolationService) {}

  @Get()
  async findAll(@Query() query: ViolationQueryDto): Promise<Violation[]> {
    return this.violationService.findAll(query);
  }

  @Get(":id")
  async findOne(@Param("id") id: number): Promise<Violation> {
    return this.violationService.findOne(id);
  }

  @Get("user/:userId")
  async findByUserId(@Param("userId") userId: number): Promise<Violation[]> {
    return this.violationService.findByUserId(userId);
  }

  @Get("user/:userId/count")
  async getViolationCount(@Param("userId") userId: number) {
    const count = await this.violationService.getViolationCount(userId);
    return { user_id: userId, violation_count: count };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateViolationDto): Promise<Violation> {
    return this.violationService.create(dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param("id") id: number): Promise<void> {
    return this.violationService.remove(id);
  }
}
