import { TestBed, inject } from '@angular/core/testing';

import { SoftChequePrintService } from './soft-cheque-print.service';

describe('SoftChequePrintService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SoftChequePrintService]
    });
  });

  it('should be created', inject([SoftChequePrintService], (service: SoftChequePrintService) => {
    expect(service).toBeTruthy();
  }));
});
