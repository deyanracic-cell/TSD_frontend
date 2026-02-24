import { TestBed, inject } from '@angular/core/testing';

import { GetLaborDataService } from './get-labor-data.service';

describe('GetLaborDataService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetLaborDataService]
    });
  });

  it('should be created', inject([GetLaborDataService], (service: GetLaborDataService) => {
    expect(service).toBeTruthy();
  }));
});
