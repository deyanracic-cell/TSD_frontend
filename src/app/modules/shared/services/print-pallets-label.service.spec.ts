import { TestBed, inject } from '@angular/core/testing';

import { PrintPalletsLabelService } from './print-pallets-label.service';

describe('PrintPalletsLabelService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PrintPalletsLabelService]
    });
  });

  it('should be created', inject([PrintPalletsLabelService], (service: PrintPalletsLabelService) => {
    expect(service).toBeTruthy();
  }));
});
