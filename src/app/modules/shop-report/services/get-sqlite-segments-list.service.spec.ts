import { TestBed, inject } from '@angular/core/testing';

import { GetSqliteSegmentsListService } from './get-sqlite-segments-list.service';

describe('GetSqliteSegmentsListService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetSqliteSegmentsListService]
    });
  });

  it('should be created', inject([GetSqliteSegmentsListService], (service: GetSqliteSegmentsListService) => {
    expect(service).toBeTruthy();
  }));
});
