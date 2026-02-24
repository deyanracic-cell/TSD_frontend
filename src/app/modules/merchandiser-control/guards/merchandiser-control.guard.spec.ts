import { TestBed, async, inject } from '@angular/core/testing';

import { MerchandiserControlGuard } from './merchandiser-control.guard';

describe('MerchandiserControlGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MerchandiserControlGuard]
    });
  });

  it('should ...', inject([MerchandiserControlGuard], (guard: MerchandiserControlGuard) => {
    expect(guard).toBeTruthy();
  }));
});
