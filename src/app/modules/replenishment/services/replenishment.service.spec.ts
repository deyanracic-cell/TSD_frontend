import { TestBed, inject } from '@angular/core/testing';

import { ReplenishmentService } from './replenishment.service';

describe('ReplenishmentService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ReplenishmentService]
    });
  });

  it('should be created', inject([ReplenishmentService], (service: ReplenishmentService) => {
    expect(service).toBeTruthy();
  }));
});
