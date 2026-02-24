import { TestBed, inject } from '@angular/core/testing';

import { CheckModuleAvailableGuardService } from './check-module-available-guard.service';

describe('CheckModuleAvailableGuardService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CheckModuleAvailableGuardService]
    });
  });

  it('should be created', inject([CheckModuleAvailableGuardService], (service: CheckModuleAvailableGuardService) => {
    expect(service).toBeTruthy();
  }));
});
