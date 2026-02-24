import { TestBed, inject } from '@angular/core/testing';

import { GetProductsByTaskService } from './get-products-by-task.service';

describe('GetProductsByTaskService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetProductsByTaskService]
    });
  });

  it('should be created', inject([GetProductsByTaskService], (service: GetProductsByTaskService) => {
    expect(service).toBeTruthy();
  }));
});
