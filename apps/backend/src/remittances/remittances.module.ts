import { Module } from '@nestjs/common';
import { RemittancesController } from './remittances.controller';
import { RemittancesService } from './remittances.service';
import { RemittancesRepository } from './remittances.repository';

@Module({
  controllers: [RemittancesController],
  providers: [RemittancesService, RemittancesRepository],
  exports: [RemittancesService],
})
export class RemittancesModule {}
