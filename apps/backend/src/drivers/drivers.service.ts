import { Injectable } from '@nestjs/common';
import { DriversRepository } from './drivers.repository';

@Injectable()
export class DriversService {
  constructor(private readonly driversRepository: DriversRepository) {}
}
