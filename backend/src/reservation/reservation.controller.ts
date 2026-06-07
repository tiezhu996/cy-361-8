import { Controller, Get, Post, Put, Body, Param, Query, HttpCode, HttpStatus } from "@nestjs/common";
import { ReservationService } from "./reservation.service";
import { Reservation } from "./reservation.entity";
import { CreateReservationDto, UpdateReservationDto, ReservationQueryDto } from "./reservation.dto";

@Controller("api/reservations")
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  @Get()
  async findAll(@Query() query: ReservationQueryDto): Promise<Reservation[]> {
    return this.reservationService.findAll(query);
  }

  @Get(":id")
  async findOne(@Param("id") id: number): Promise<Reservation> {
    return this.reservationService.findOne(id);
  }

  @Get("user/:userId")
  async findByUserId(@Param("userId") userId: number): Promise<Reservation[]> {
    return this.reservationService.findByUserId(userId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateReservationDto): Promise<Reservation> {
    return this.reservationService.create(dto);
  }

  @Put(":id")
  async update(@Param("id") id: number, @Body() dto: UpdateReservationDto): Promise<Reservation> {
    return this.reservationService.update(id, dto);
  }

  @Put(":id/check-in")
  async checkIn(@Param("id") id: number): Promise<Reservation> {
    return this.reservationService.checkIn(id);
  }

  @Put(":id/check-out")
  async checkOut(@Param("id") id: number): Promise<Reservation> {
    return this.reservationService.checkOut(id);
  }

  @Put(":id/cancel")
  async cancel(@Param("id") id: number): Promise<Reservation> {
    return this.reservationService.cancel(id);
  }

  @Put(":id/no-show")
  async markNoShow(@Param("id") id: number): Promise<Reservation> {
    return this.reservationService.markNoShow(id);
  }
}
