import { constructByInterface } from '../../../helpers/construct-by-interface';

export enum DirectionsStatusEnum {
  INIT, LOADING, LOADED,
}

export class MixPalletModel {

  palletBarcode: string;
  placeName: string;
  directionCount: number;
  directions: MixPalletDirectionModel[];
  wares: MixPalletWareModel[];
  splited: boolean;
  directionsStatus: DirectionsStatusEnum = DirectionsStatusEnum.INIT;
  palletDirections: {[code: string]: MixPalletDirectionModel} = {};
  checked = false;

  constructor(o: MixPalletModel) {
    constructByInterface(o, this, {directions: MixPalletDirectionModel});
  }
}

export class MixPalletDirectionModel {
  code: string;
  name: string;
  waresCount?: number;
  wares?: MixPalletWareModel[];
  directionPallet?: string;
  activation?: boolean;

  constructor(o?: MixPalletDirectionModel) {
    constructByInterface(o, this);
    this.code = this.code.trim();
  }
}

export class MixPalletWareModel {
  code: string;
  name: string;
  count: number;
  directionCode: string;

  constructor(o?: MixPalletWareModel) {
    constructByInterface(o, this);
    this.directionCode = this.directionCode.trim();
  }
}

export class MixPalletSplitData {
  directionCode: string; // "00001",
  directionName: string; // "Бакалея",
  directionPallet: string; // "PD000019",
  activation: boolean;

  constructor(o?: MixPalletSplitData) {
    constructByInterface(o, this);
    this.directionCode = this.directionCode.trim();
  }
}
