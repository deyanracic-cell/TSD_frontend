import { TestBed, inject } from '@angular/core/testing';

import { SalesReportDataService } from './sales-report-data.service';

describe('SalesReportDataService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SalesReportDataService]
    });
  });

  it('should ...', inject([SalesReportDataService], (service: SalesReportDataService) => {
    expect(service).toBeTruthy();
  }));
});
