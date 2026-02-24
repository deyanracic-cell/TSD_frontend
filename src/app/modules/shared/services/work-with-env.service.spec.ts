/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { WorkWithEnvService } from './work-with-env.service';

describe('WorkWithEnvService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WorkWithEnvService]
    });
  });

  it('should ...', inject([WorkWithEnvService], (service: WorkWithEnvService) => {
    expect(service).toBeTruthy();
  }));
});
