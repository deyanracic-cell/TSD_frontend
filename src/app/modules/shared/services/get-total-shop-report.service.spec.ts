import { TestBed, inject } from '@angular/core/testing';

import { GetTotalShopReportService } from './get-total-shop-report.service';

describe('GetTotalShopReportService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetTotalShopReportService]
    });
  });

  it('should be created', inject([GetTotalShopReportService], (service: GetTotalShopReportService) => {
    expect(service).toBeTruthy();
  }));
});
