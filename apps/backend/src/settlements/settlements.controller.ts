import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SettlementsService } from './settlements.service';
import { CreateSettlementDto } from './dto/create-settlement.dto';
import { UpdateSettlementDto } from './dto/update-settlement.dto';
import { QuerySettlementsDto } from './dto/query-settlements.dto';
import { VoidSettlementDto } from './dto/void-settlement.dto';
import { CreateEarningDto } from './dto/create-earning.dto';
import { UpdateEarningDto } from './dto/update-earning.dto';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { CreatePayableDto } from './dto/create-payable.dto';
import { UpdatePayableDto } from './dto/update-payable.dto';
import { CreateRemittanceDto } from './dto/create-remittance.dto';
import { UpdateRemittanceDto } from './dto/update-remittance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PERMISSIONS } from '../auth/permissions';
import type { SafeUser } from '../users/users.service';

@Controller('settlements')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class SettlementsController {
  constructor(private readonly settlementsService: SettlementsService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_READ)
  findAll(@Query() query: QuerySettlementsDto) {
    return this.settlementsService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_READ)
  findOne(@Param('id') id: string) {
    return this.settlementsService.findOne(id);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_CREATE)
  create(@Body() dto: CreateSettlementDto, @CurrentUser() user: SafeUser) {
    return this.settlementsService.create(dto, user.id);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  update(@Param('id') id: string, @Body() dto: UpdateSettlementDto) {
    return this.settlementsService.update(id, dto);
  }

  // --- Earnings ---------------------------------------------------------------

  @Post(':id/earnings')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  createEarning(
    @Param('id') id: string,
    @Body() dto: CreateEarningDto,
    @CurrentUser() user: SafeUser,
  ) {
    return this.settlementsService.createEarning(id, dto, user.id);
  }

  @Patch(':id/earnings/:earningId')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  updateEarning(
    @Param('id') id: string,
    @Param('earningId') earningId: string,
    @Body() dto: UpdateEarningDto,
  ) {
    return this.settlementsService.updateEarning(id, earningId, dto);
  }

  @Delete(':id/earnings/:earningId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  deleteEarning(@Param('id') id: string, @Param('earningId') earningId: string) {
    return this.settlementsService.deleteEarning(id, earningId);
  }

  // --- Expenses -----------------------------------------------------------------

  @Post(':id/expenses')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  createExpense(
    @Param('id') id: string,
    @Body() dto: CreateExpenseDto,
    @CurrentUser() user: SafeUser,
  ) {
    return this.settlementsService.createExpense(id, dto, user.id);
  }

  @Patch(':id/expenses/:expenseId')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  updateExpense(
    @Param('id') id: string,
    @Param('expenseId') expenseId: string,
    @Body() dto: UpdateExpenseDto,
  ) {
    return this.settlementsService.updateExpense(id, expenseId, dto);
  }

  @Delete(':id/expenses/:expenseId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  deleteExpense(@Param('id') id: string, @Param('expenseId') expenseId: string) {
    return this.settlementsService.deleteExpense(id, expenseId);
  }

  // --- Payables -----------------------------------------------------------------

  @Post(':id/payables')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  createPayable(
    @Param('id') id: string,
    @Body() dto: CreatePayableDto,
    @CurrentUser() user: SafeUser,
  ) {
    return this.settlementsService.createPayable(id, dto, user.id);
  }

  @Patch(':id/payables/:payableId')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  updatePayable(
    @Param('id') id: string,
    @Param('payableId') payableId: string,
    @Body() dto: UpdatePayableDto,
  ) {
    return this.settlementsService.updatePayable(id, payableId, dto);
  }

  @Delete(':id/payables/:payableId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  deletePayable(@Param('id') id: string, @Param('payableId') payableId: string) {
    return this.settlementsService.deletePayable(id, payableId);
  }

  // --- Remittances --------------------------------------------------------------

  @Post(':id/remittances')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  createRemittance(
    @Param('id') id: string,
    @Body() dto: CreateRemittanceDto,
    @CurrentUser() user: SafeUser,
  ) {
    return this.settlementsService.createRemittance(id, dto, user.id);
  }

  @Patch(':id/remittances/:remittanceId')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  updateRemittance(
    @Param('id') id: string,
    @Param('remittanceId') remittanceId: string,
    @Body() dto: UpdateRemittanceDto,
  ) {
    return this.settlementsService.updateRemittance(id, remittanceId, dto);
  }

  @Delete(':id/remittances/:remittanceId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_UPDATE)
  deleteRemittance(@Param('id') id: string, @Param('remittanceId') remittanceId: string) {
    return this.settlementsService.deleteRemittance(id, remittanceId);
  }

  // --- Lifecycle ------------------------------------------------------------

  @Post(':id/submit')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_SUBMIT)
  submit(@Param('id') id: string, @CurrentUser() user: SafeUser) {
    return this.settlementsService.submit(id, user.id);
  }

  @Post(':id/collect')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_COLLECT)
  collect(@Param('id') id: string, @CurrentUser() user: SafeUser) {
    return this.settlementsService.collect(id, user.id);
  }

  @Post(':id/pay')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_PAY)
  pay(@Param('id') id: string, @CurrentUser() user: SafeUser) {
    return this.settlementsService.pay(id, user.id);
  }

  @Post(':id/void')
  @RequirePermissions(PERMISSIONS.SETTLEMENTS_VOID)
  void(@Param('id') id: string, @Body() dto: VoidSettlementDto, @CurrentUser() user: SafeUser) {
    return this.settlementsService.void(id, dto, user.id);
  }
}
