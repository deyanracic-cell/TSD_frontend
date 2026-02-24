import { TestBed, inject } from '@angular/core/testing';

import { HashStorageService } from './hash-storage.service';

describe('HashStorageService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HashStorageService]
    });
  });

  it('should be created', inject([HashStorageService], (service: HashStorageService) => {
    expect(service).toBeTruthy();
  }));
});
