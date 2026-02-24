import { TestBed, inject } from '@angular/core/testing';

import { ReplenishmentPalletService } from './replenishment-pallet.service';

describe('ReplenishmentPalletService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ReplenishmentPalletService]
    });
  });

  it('should be created', inject([ReplenishmentPalletService], (service: ReplenishmentPalletService) => {
    expect(service).toBeTruthy();
  }));
});
