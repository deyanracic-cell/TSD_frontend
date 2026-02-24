import { ShipmentPalletModule } from './shipment-pallet.module';

describe('ShipmentPalletModule', () => {
  let shipmentPalletModule: ShipmentPalletModule;

  beforeEach(() => {
    shipmentPalletModule = new ShipmentPalletModule();
  });

  it('should create an instance', () => {
    expect(shipmentPalletModule).toBeTruthy();
  });
});
