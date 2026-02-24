import { TestBed, inject } from '@angular/core/testing';

import { OldRestService } from './old-rest.service';

describe('OldRestService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OldRestService]
    });
  });

  it('should be created', inject([OldRestService], (service: OldRestService) => {
    expect(service).toBeTruthy();
  }));
});
