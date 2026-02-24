/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { PalletConsistService } from '../components/pallet-consist.service';

describe('PalletConsistService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PalletConsistService]
    });
  });

  it('should ...', inject([PalletConsistService], (service: PalletConsistService) => {
    expect(service).toBeTruthy();
  }));
});
