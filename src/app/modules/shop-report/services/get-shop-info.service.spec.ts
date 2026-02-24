import { TestBed, inject } from '@angular/core/testing';

import { GetShopInfoService } from './get-shop-info.service';

describe('GetShopInfoService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetShopInfoService]
    });
  });

  it('should be created', inject([GetShopInfoService], (service: GetShopInfoService) => {
    expect(service).toBeTruthy();
  }));
});
