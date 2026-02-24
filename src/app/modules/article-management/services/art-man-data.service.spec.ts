import { TestBed, inject } from '@angular/core/testing';

import { ArtManDataService } from './art-man-data.service';

describe('ArtManDataService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ArtManDataService]
    });
  });

  it('should be created', inject([ArtManDataService], (service: ArtManDataService) => {
    expect(service).toBeTruthy();
  }));
});
