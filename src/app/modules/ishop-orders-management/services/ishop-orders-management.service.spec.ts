import { TestBed } from '@angular/core/testing';

import { IshopOrdersManagementService } from './ishop-orders-management.service';

describe('IshopOrdersManagementService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: IshopOrdersManagementService = TestBed.get(IshopOrdersManagementService);
    expect(service).toBeTruthy();
  });
});
