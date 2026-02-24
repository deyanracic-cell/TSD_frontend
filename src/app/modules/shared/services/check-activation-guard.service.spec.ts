import { TestBed, inject } from '@angular/core/testing';

import { NeedActivationGuardService } from './check-activation-guard.service';

describe('NeedActivationGuardService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NeedActivationGuardService]
    });
  });

  it('should be created', inject([NeedActivationGuardService], (service: NeedActivationGuardService) => {
    expect(service).toBeTruthy();
  }));
});
