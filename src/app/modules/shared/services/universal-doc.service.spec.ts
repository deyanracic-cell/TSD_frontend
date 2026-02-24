/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { UniversalDocService } from './universal-doc.service';

describe('UniversalDocService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UniversalDocService]
    });
  });

  it('should ...', inject([UniversalDocService], (service: UniversalDocService) => {
    expect(service).toBeTruthy();
  }));
});
