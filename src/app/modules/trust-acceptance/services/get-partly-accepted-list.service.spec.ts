import { TestBed, inject } from '@angular/core/testing';

import { GetPartlyAcceptedListService } from './get-partly-accepted-list.service';

describe('GetPartlyAcceptedListService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetPartlyAcceptedListService]
    });
  });

  it('should be created', inject([GetPartlyAcceptedListService], (service: GetPartlyAcceptedListService) => {
    expect(service).toBeTruthy();
  }));
});
