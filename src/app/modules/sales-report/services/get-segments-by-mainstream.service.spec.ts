import { TestBed, inject } from '@angular/core/testing';

import { GetSegmentsByMainstreamService } from './get-segments-by-mainstream.service';

describe('GetSegmentsByMainstreamService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetSegmentsByMainstreamService]
    });
  });

  it('should be created', inject([GetSegmentsByMainstreamService], (service: GetSegmentsByMainstreamService) => {
    expect(service).toBeTruthy();
  }));
});
