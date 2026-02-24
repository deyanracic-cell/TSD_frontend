/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { PalletInventoryService } from './pallet-inventory.service';

describe('PalletInventoryService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PalletInventoryService]
    });
  });

  it('should ...', inject([PalletInventoryService], (service: PalletInventoryService) => {
    expect(service).toBeTruthy();
  }));
});
