import { TestBed, inject } from '@angular/core/testing';

import { GetDayService } from './get-day.service';

describe('GetDayService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetDayService]
    });
  });

  it('should be created', inject([GetDayService], (service: GetDayService) => {
    expect(service).toBeTruthy();
  }));
});
