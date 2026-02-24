import { TestBed, inject } from '@angular/core/testing';

import { GetPeridShopReportBySegmentsService } from './get-perid-shop-report-by-segments.service';

describe('GetPeridShopReportBySegmentsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetPeridShopReportBySegmentsService]
    });
  });

  it('should be created', inject([GetPeridShopReportBySegmentsService], (service: GetPeridShopReportBySegmentsService) => {
    expect(service).toBeTruthy();
  }));
});
