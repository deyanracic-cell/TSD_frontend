import { TestBed, inject } from '@angular/core/testing';

import { GetActiveTasksService } from './get-active-tasks.service';

describe('GetActiveTasksService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetActiveTasksService]
    });
  });

  it('should be created', inject([GetActiveTasksService], (service: GetActiveTasksService) => {
    expect(service).toBeTruthy();
  }));
});
