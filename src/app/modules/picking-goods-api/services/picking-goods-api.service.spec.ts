import { TestBed, inject } from '@angular/core/testing';

import { PickingGoodsApiService } from './picking-goods-api.service';

describe('PickingGoodsApiService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PickingGoodsApiService]
    });
  });

  it('should be created', inject([PickingGoodsApiService], (service: PickingGoodsApiService) => {
    expect(service).toBeTruthy();
  }));
});
