import { TestBed } from '@angular/core/testing';

import { IshopOrdersPreparingService } from './ishop-orders-preparing.service';

describe('IshopOrdersPreparingService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: IshopOrdersPreparingService = TestBed.get(IshopOrdersPreparingService);
    expect(service).toBeTruthy();
  });
});
