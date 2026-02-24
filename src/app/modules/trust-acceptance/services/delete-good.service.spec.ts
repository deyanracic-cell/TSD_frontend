import { TestBed, inject } from '@angular/core/testing';

import { DeleteGoodService } from './delete-good.service';

describe('DeleteGoodService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DeleteGoodService]
    });
  });

  it('should be created', inject([DeleteGoodService], (service: DeleteGoodService) => {
    expect(service).toBeTruthy();
  }));
});
