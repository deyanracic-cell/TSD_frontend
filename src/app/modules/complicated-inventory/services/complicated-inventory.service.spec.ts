import { TestBed, inject } from '@angular/core/testing';

import { ComplicatedInventoryService } from './complicated-inventory.service';

describe('ComplicatedInventoryService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ComplicatedInventoryService]
    });
  });

  it('should be created', inject([ComplicatedInventoryService], (service: ComplicatedInventoryService) => {
    expect(service).toBeTruthy();
  }));
});
