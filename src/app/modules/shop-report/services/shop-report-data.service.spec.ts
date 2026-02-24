import { TestBed, inject } from '@angular/core/testing';

import { ShopReportDataService } from './shop-report-data.service';

describe('ShopReportDataService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ShopReportDataService]
    });
  });

  it('should be created', inject([ShopReportDataService], (service: ShopReportDataService) => {
    expect(service).toBeTruthy();
  }));
});
