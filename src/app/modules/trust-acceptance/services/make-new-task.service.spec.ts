import { TestBed, inject } from '@angular/core/testing';

import { MakeNewTaskService } from './make-new-task.service';

describe('MakeNewTaskService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MakeNewTaskService]
    });
  });

  it('should be created', inject([MakeNewTaskService], (service: MakeNewTaskService) => {
    expect(service).toBeTruthy();
  }));
});
