import { TestBed, inject } from '@angular/core/testing';

import { GetAllDataByShopService } from './get-all-data-by-shop.service';

describe('GetAllDataByShopService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetAllDataByShopService]
    });
  });

  it('should be created', inject([GetAllDataByShopService], (service: GetAllDataByShopService) => {
    expect(service).toBeTruthy();
  }));
});
