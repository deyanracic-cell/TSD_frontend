import { TestBed, inject } from '@angular/core/testing';

import { BoxManagementService } from './box-management.service';

describe('BoxManagementService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BoxManagementService]
    });
  });

  it('should be created', inject([BoxManagementService], (service: BoxManagementService) => {
    expect(service).toBeTruthy();
  }));
});
