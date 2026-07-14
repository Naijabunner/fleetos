import { Injectable } from '@nestjs/common';
import { RemittancesRepository } from './remittances.repository';

@Injectable()
export class RemittancesService {
  constructor(private readonly remittancesRepository: RemittancesRepository) {}
}
