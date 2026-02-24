import { TestBed, async, inject } from '@angular/core/testing';

import { MerchandiserControlLogoutGuard } from './merchandiser-control-logout.guard';

describe('MerchandiserControlLogoutGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MerchandiserControlLogoutGuard]
    });
  });

  it('should ...', inject([MerchandiserControlLogoutGuard], (guard: MerchandiserControlLogoutGuard) => {
    expect(guard).toBeTruthy();
  }));
});
