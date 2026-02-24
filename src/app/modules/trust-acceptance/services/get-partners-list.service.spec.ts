import { TestBed, inject } from '@angular/core/testing';

import { GetPartnersListService } from './get-partners-list.service';

describe('GetPartnersListService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetPartnersListService]
    });
  });

  it('should be created', inject([GetPartnersListService], (service: GetPartnersListService) => {
    expect(service).toBeTruthy();
  }));
});
