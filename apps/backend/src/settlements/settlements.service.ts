import { Injectable } from '@nestjs/common';
import { SettlementsRepository } from './settlements.repository';

// The settlement lifecycle state machine (draft -> submitted -> collected/paid
// -> completed, void from any pre-completion state) lives entirely in this
// service once implemented -- see docs/03-System-Architecture.md §3.3.

@Injectable()
export class SettlementsService {
  constructor(private readonly settlementsRepository: SettlementsRepository) {}
}
