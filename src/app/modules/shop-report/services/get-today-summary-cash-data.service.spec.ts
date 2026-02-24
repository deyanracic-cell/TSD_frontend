import { TestBed, inject } from '@angular/core/testing';

import { GetSummaryCashDataService } from './get-today-summary-cash-data.service';

describe('GetSummaryCashDataService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetSummaryCashDataService]
    });
  });

  it('should be created', inject([GetSummaryCashDataService], (service: GetSummaryCashDataService) => {
    expect(service).toBeTruthy();
  }));
});
