import { TestBed, async, inject } from '@angular/core/testing';

import { IshopZoneManagementGuard } from './ishop-zone-management.guard';

describe('IshopZoneManagementGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [IshopZoneManagementGuard]
    });
  });

  it('should ...', inject([IshopZoneManagementGuard], (guard: IshopZoneManagementGuard) => {
    expect(guard).toBeTruthy();
  }));
});
