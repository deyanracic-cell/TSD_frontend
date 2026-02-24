import { TestBed, inject } from '@angular/core/testing';

import { GetCuaServerTimeService } from './get-cua-server-time.service';

describe('GetCuaServerTimeService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetCuaServerTimeService]
    });
  });

  it('should be created', inject([GetCuaServerTimeService], (service: GetCuaServerTimeService) => {
    expect(service).toBeTruthy();
  }));
});
