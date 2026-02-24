import { TestBed, inject } from '@angular/core/testing';

import { ChangeTaskStatusService } from './change-task-status.service';

describe('ChangeTaskStatusService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ChangeTaskStatusService]
    });
  });

  it('should be created', inject([ChangeTaskStatusService], (service: ChangeTaskStatusService) => {
    expect(service).toBeTruthy();
  }));
});
