import { TestBed, inject } from '@angular/core/testing';

import { SegmentRatingService } from './segment-rating.service';

describe('SegmentRatingService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SegmentRatingService]
    });
  });

  it('should be created', inject([SegmentRatingService], (service: SegmentRatingService) => {
    expect(service).toBeTruthy();
  }));
});
