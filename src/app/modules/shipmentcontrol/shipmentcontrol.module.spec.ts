import { ShipmentcontrolModule } from './shipmentcontrol.module';

describe('ShipmentcontrolModule', () => {
  let shipmentcontrolModule: ShipmentcontrolModule;

  beforeEach(() => {
    shipmentcontrolModule = new ShipmentcontrolModule();
  });

  it('should create an instance', () => {
    expect(shipmentcontrolModule).toBeTruthy();
  });
});
