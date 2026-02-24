import { TestBed, inject } from '@angular/core/testing';

import { RequestBlockScreenService } from './request-block-screen.service';

describe('RequestBlockScreenService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RequestBlockScreenService]
    });
  });

  it('should be created', inject([RequestBlockScreenService], (service: RequestBlockScreenService) => {
    expect(service).toBeTruthy();
  }));
});
