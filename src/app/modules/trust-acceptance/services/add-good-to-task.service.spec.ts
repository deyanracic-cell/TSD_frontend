import { TestBed, inject } from '@angular/core/testing';

import { AddGoodToTaskService } from './add-good-to-task.service';

describe('AddGoodToTaskService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AddGoodToTaskService]
    });
  });

  it('should be created', inject([AddGoodToTaskService], (service: AddGoodToTaskService) => {
    expect(service).toBeTruthy();
  }));
});
