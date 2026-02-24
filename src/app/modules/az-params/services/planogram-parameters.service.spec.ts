import { TestBed, inject } from '@angular/core/testing';

import { PlanogramParametersService } from './planogram-parameters.service';

describe('PlanogramParametersService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PlanogramParametersService]
    });
  });

  it('should be created', inject([PlanogramParametersService], (service: PlanogramParametersService) => {
    expect(service).toBeTruthy();
  }));
});
