import { TestBed, inject } from '@angular/core/testing';

import { GetTrademarkListService } from './get-trademark-list.service';

describe('GetTrademarkListService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetTrademarkListService]
    });
  });

  it('should be created', inject([GetTrademarkListService], (service: GetTrademarkListService) => {
    expect(service).toBeTruthy();
  }));
});
