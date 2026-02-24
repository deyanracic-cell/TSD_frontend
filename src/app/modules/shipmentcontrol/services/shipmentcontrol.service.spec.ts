import { TestBed } from '@angular/core/testing';

import { ShipmentcontrolService } from './shipmentcontrol.service';

describe('ShipmentcontrolService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: ShipmentcontrolService = TestBed.get(ShipmentcontrolService);
    expect(service).toBeTruthy();
  });
});
