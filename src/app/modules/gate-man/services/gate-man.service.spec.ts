import { TestBed, inject } from '@angular/core/testing';

import { GateManService } from '../services/gate-man.service';

describe('GateManService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GateManService]
    });
  });

  it('should ...', inject([GateManService], (service: GateManService) => {
    expect(service).toBeTruthy();
  }));
});
