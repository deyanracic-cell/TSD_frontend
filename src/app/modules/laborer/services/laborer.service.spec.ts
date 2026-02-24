import { TestBed, inject } from '@angular/core/testing';

import { LaborerService } from './laborer.service';

describe('LaborerService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LaborerService]
    });
  });

  it('should be created', inject([LaborerService], (service: LaborerService) => {
    expect(service).toBeTruthy();
  }));
});
