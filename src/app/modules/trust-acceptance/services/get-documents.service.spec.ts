import { TestBed, inject } from '@angular/core/testing';

import { GetDocumentsService } from './get-documents.service';

describe('GetDocumentsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GetDocumentsService]
    });
  });

  it('should be created', inject([GetDocumentsService], (service: GetDocumentsService) => {
    expect(service).toBeTruthy();
  }));
});
