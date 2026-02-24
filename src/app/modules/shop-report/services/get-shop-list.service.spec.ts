import { TestBed, inject } from '@angular/core/testing';

import { GetShopListService } from './get-shop-list.service';

describe('GetShopListService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetShopListService]
    });
  });

  it('should be created', inject([GetShopListService], (service: GetShopListService) => {
    expect(service).toBeTruthy();
  }));
});
