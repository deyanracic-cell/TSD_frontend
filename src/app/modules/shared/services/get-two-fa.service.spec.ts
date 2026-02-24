import { TestBed, inject } from '@angular/core/testing';

import { GetTwoFAService } from './get-two-fa.service';

describe('GetTwoFAService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetTwoFAService]
    });
  });

  it('should be created', inject([GetTwoFAService], (service: GetTwoFAService) => {
    expect(service).toBeTruthy();
  }));
});
