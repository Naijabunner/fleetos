import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { DriversService } from './drivers.service';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { QueryDriversDto } from './dto/query-drivers.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../auth/permissions';
import type { Driver } from '../generated/prisma/client';

@Controller('drivers')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.DRIVERS_READ)
  findAll(@Query() query: QueryDriversDto): Promise<Driver[]> {
    return this.driversService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.DRIVERS_READ)
  findOne(@Param('id') id: string): Promise<Driver> {
    return this.driversService.findOne(id);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.DRIVERS_CREATE)
  create(@Body() dto: CreateDriverDto): Promise<Driver> {
    return this.driversService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.DRIVERS_UPDATE)
  update(@Param('id') id: string, @Body() dto: UpdateDriverDto): Promise<Driver> {
    return this.driversService.update(id, dto);
  }
}
