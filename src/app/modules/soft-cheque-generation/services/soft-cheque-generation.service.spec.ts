import { TestBed, inject } from '@angular/core/testing';

import { SoftChequeGenerationService } from './soft-cheque-generation.service';

describe('SoftChequeGenerationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SoftChequeGenerationService]
    });
  });

  it('should be created', inject([SoftChequeGenerationService], (service: SoftChequeGenerationService) => {
    expect(service).toBeTruthy();
  }));
});
