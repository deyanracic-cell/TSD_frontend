import { TestBed, inject } from '@angular/core/testing';

import { GetPlanExecutionService } from './get-plan-execution.service';

describe('GetPlanExecutionService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetPlanExecutionService]
    });
  });

  it('should be created', inject([GetPlanExecutionService], (service: GetPlanExecutionService) => {
    expect(service).toBeTruthy();
  }));
});
