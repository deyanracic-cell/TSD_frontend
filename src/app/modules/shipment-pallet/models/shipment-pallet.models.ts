export interface ShipmentPalletInterface {
  pallet?: string;
  pallets: string[];
}

export class ShipmentPalletModel implements ShipmentPalletInterface {
  pallet: string;
  pallets: string[];

  constructor(pallet = null, pallets = []) {
    this.construct({pallet, pallets});
  }

  construct(model: {pallet: string, pallets: string[]}): void {
    this.pallet = model.pallet;
    this.pallets = model.pallets;
  }
}
