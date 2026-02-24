/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { GateQueueService } from './gate-queue.service';

describe('GateQueueService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GateQueueService]
    });
  });

  it('should ...', inject([GateQueueService], (service: GateQueueService) => {
    expect(service).toBeTruthy();
  }));
});
