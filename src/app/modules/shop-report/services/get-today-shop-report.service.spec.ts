import { TestBed, inject } from '@angular/core/testing';

import { GetTodayShopReportService } from './get-today-shop-report.service';

describe('GetTodayShopReportService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetTodayShopReportService]
    });
  });

  it('should be created', inject([GetTodayShopReportService], (service: GetTodayShopReportService) => {
    expect(service).toBeTruthy();
  }));
});
