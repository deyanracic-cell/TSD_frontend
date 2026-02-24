import { TestBed, inject } from '@angular/core/testing';

import { ShipmentPalletService } from './shipment-pallet.service';

describe('ShipmentPalletService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ShipmentPalletService]
    });
  });

  it('should be created', inject([ShipmentPalletService], (service: ShipmentPalletService) => {
    expect(service).toBeTruthy();
  }));
});
