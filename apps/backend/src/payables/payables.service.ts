import { Injectable } from '@nestjs/common';
import { PayablesRepository } from './payables.repository';

@Injectable()
export class PayablesService {
  constructor(private readonly payablesRepository: PayablesRepository) {}
}
