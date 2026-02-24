import { TestBed, inject } from '@angular/core/testing';

import { IshopOrdersBoxesService } from './ishop-orders-boxes.service';

describe('IshopOrdersBoxesService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [IshopOrdersBoxesService]
    });
  });

  it('should be created', inject([IshopOrdersBoxesService], (service: IshopOrdersBoxesService) => {
    expect(service).toBeTruthy();
  }));
});
