import { TestBed, inject } from '@angular/core/testing';

import { PopolnenieService } from './popolnenie.service';

describe('PopolnenieService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PopolnenieService]
    });
  });

  it('should be created', inject([PopolnenieService], (service: PopolnenieService) => {
    expect(service).toBeTruthy();
  }));
});
