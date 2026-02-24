import { TestBed, async, inject } from '@angular/core/testing';

import { PalletConsistReconciliationGuard } from './pallet-consist-reconciliation.guard';

describe('PalletConsistReconciliationGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PalletConsistReconciliationGuard]
    });
  });

  it('should ...', inject([PalletConsistReconciliationGuard], (guard: PalletConsistReconciliationGuard) => {
    expect(guard).toBeTruthy();
  }));
});
