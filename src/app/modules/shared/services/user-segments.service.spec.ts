import { TestBed, inject } from '@angular/core/testing';

import { UserSegmentsService } from './user-segments.service';

describe('UserSegmentsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserSegmentsService]
    });
  });

  it('should ...', inject([UserSegmentsService], (service: UserSegmentsService) => {
    expect(service).toBeTruthy();
  }));
});
