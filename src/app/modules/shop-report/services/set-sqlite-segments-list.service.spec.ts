import { TestBed, inject } from '@angular/core/testing';

import { SetSqliteSegmentsListService } from './set-sqlite-segments-list.service';

describe('SetSqliteSegmentsListService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SetSqliteSegmentsListService]
    });
  });

  it('should be created', inject([SetSqliteSegmentsListService], (service: SetSqliteSegmentsListService) => {
    expect(service).toBeTruthy();
  }));
});
