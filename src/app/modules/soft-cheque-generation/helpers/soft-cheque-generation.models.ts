export interface UserInterface {
  user_id: number;
  barcode: string;
  user_name: string;
  user_fio: string;
}

export class User implements UserInterface {
  user_id: number;
  barcode: string;
  user_name: string;
  user_fio: string;

  constructor(o: UserInterface) {
    Object.keys(o).forEach(key => this[key] = o[key]);
  }
}

export interface UnitInterface {
  id?: string;
  name: string;
  ratio: number;
  main?: string;
  unit_name?: string;
}

export class Unit implements UnitInterface {
  id: string;
  name: string;
  ratio: number;
  main: string;
  unit_name: string;

  constructor(o: UnitInterface) {
    Object.keys(o).forEach(key => this[key] = o[key]);
  }
}

export interface WareInterface {
  id: string;
  code: string;
  barcode: string;
  name: string;
  price: number;
}

export class Ware implements WareInterface {
  id: string;
  code: string;
  barcode: string;
  name: string;
  price: number;

  constructor(o: WareInterface) {
    Object.keys(o).forEach(key => this[key] = o[key]);
  }

  get clearCode() {
    const matches = this.code.match(/^0*([1-9]+$)/);
    if (matches && matches[1]) {
      return matches[1];
    }
    return null;
  }
}

export interface InterfaceWareInterface {
  status: number;
  ware: WareInterface;
  unit: UnitInterface;
  pictureUrl?: string;
}

export class InterfaceWare implements InterfaceWareInterface {
  status: number;
  ware: Ware;
  unit: Unit;
  pictureUrl: string;

  constructor(o: InterfaceWareInterface) {
    this.status = o.status;
    this.ware = new Ware(o.ware);
    this.unit = new Unit(o.unit);
  }
}

export interface InterfaceInterface {
  id: string;
  name: string;
  wares: InterfaceWareInterface[];
  users: UserInterface[];
}

export class Interface implements InterfaceInterface {
  id: string;
  name: string;
  wares: InterfaceWare[];
  users: User[];

  constructor(o: InterfaceInterface) {
    this.id = o.id;
    this.name = o.name;
    this.wares = o.wares.map(ware => new InterfaceWare(ware));
    this.users = o.users.map(user => new User(user));
  }
}

export interface SoftChequeWareInterface {
  ware: InterfaceWareInterface;
  quantity: number;
}

export class SoftChequeWare implements SoftChequeWareInterface {
  ware: InterfaceWare;
  quantity: number;

  constructor(o: SoftChequeWareInterface) {
    this.ware = new InterfaceWare(o.ware);
    this.quantity = o.quantity;
  }
}

export interface SoftChequeInterface {
  id: string;
  wares: SoftChequeWareInterface[];
  interface: InterfaceInterface;
  date: string;
}

export class SoftCheque implements SoftChequeInterface {
  id: string;
  wares: SoftChequeWare[];
  interface: Interface;
  date: string;

  constructor(o: SoftChequeInterface) {
    this.id = o.id;
    this.wares = o.wares.map(w => new SoftChequeWare(w));
    this.interface = new Interface(o.interface);
    this.date = o.date;
  }
}
