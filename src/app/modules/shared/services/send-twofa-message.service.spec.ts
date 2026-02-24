import { TestBed, inject } from '@angular/core/testing';

import { SendTwofaMessageService } from './send-twofa-message.service';

describe('SendTwofaMessageService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SendTwofaMessageService]
    });
  });

  it('should be created', inject([SendTwofaMessageService], (service: SendTwofaMessageService) => {
    expect(service).toBeTruthy();
  }));
});
