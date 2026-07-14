import { Module } from '@nestjs/common';
import { EarningsController } from './earnings.controller';
import { EarningsService } from './earnings.service';
import { EarningsRepository } from './earnings.repository';

@Module({
  controllers: [EarningsController],
  providers: [EarningsService, EarningsRepository],
  exports: [EarningsService],
})
export class EarningsModule {}
