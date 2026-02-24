export interface DirectionInterface {
  code: string,
  name: string,
}

export interface ReplenishmentSale {
  position: string;
  positionBarcode: string;
}

export interface ReplenishmentWare {
  name: string;
  code: string;
  sale: ReplenishmentSale; // sale for repl
  action: 'EMPTYPALLET'|'FULLSHELF'|'REPLENISH'|null; // action of ware
  // cart: boolean;
  dates: Object; // prod dates
  emergency: boolean; // emergency ware
  fullReplenish: number; // hz
  object: Object; // in case
  quantity: number; // quantity for all repl
  replenish: number; // already replenished
  rest: number; // quantity of wares to take
  restCart: number; // cart wares quantity
  restPallet: number; // rest wares of pallet
  // select: boolean; // hz
  unit: {name: string, ratio: number}; // unit of ware
}

export interface ReplenishmentSite {
  sale: ReplenishmentSale;
  wares: ReplenishmentWare[];
  empty: number; // quantity of empty wares
  rest: number; // sum of rest wares
}

export class ReplenishmentTask {
  wares: ReplenishmentWare[];
  guid?: string;
  taskGuid?: string;
  status?: string;
  pallet?: string;
  dictWares?: Object;
  dictSites?: Object;

  /*get cartWares() {
    return Object.keys(this.dictWares).filter(key => key);
  }

  get cartSites() {
    return this.getCartDict(this.dictSites);
  }

  private getCartDict(dict: Object): Object {
    const result: Object = {};
    Object.keys(dict).forEach(key => {
      const el = dict[key].filter(ware => ware['restCart'] > 0);
      if (el.length > 0) {
        result[key] = el;
      }
    });
    return result;
  }*/
}
