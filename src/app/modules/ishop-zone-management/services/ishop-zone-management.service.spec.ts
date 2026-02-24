import { TestBed, inject } from '@angular/core/testing';

import { IshopZoneManagementService } from './ishop-zone-management.service';

describe('IshopZoneManagementService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [IshopZoneManagementService]
    });
  });

  it('should be created', inject([IshopZoneManagementService], (service: IshopZoneManagementService) => {
    expect(service).toBeTruthy();
  }));
});
