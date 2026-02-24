export interface IHttpShops {
  error: boolean;
  errorCode: number;
  mes: string;
  shops: IShop[];
}

export interface IShop {
  email: string;
  id: string;
  name: string;
  olapCode: number;
  openDate: Date;
  scudRestTime: number;
}
