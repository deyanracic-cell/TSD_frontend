import { TestBed, inject } from '@angular/core/testing';

import { GetSegmentsListService } from './get-segments-list.service';

describe('GetSegmentsListService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetSegmentsListService]
    });
  });

  it('should be created', inject([GetSegmentsListService], (service: GetSegmentsListService) => {
    expect(service).toBeTruthy();
  }));
});
