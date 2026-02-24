export interface ISupplier {
  code?: number,
  name: string,
  guid: string,
  arrivalDate?: Date
}

export interface IHttpGetSuppliersResponse {
  error: boolean,
  mes: string,
  errorCode: number,
  data: { suppliers: ISupplier[] }
}

export interface IHttpFixSupplierResponse {
  error: boolean,
  mes: string,
  errorCode: number,
}


export interface IHttpGetOrderByNumber {
  error: boolean,
  mes: string,
  errorCode: number,
  data: {
    number: number,
    date: string,
    guid: string,
    name: string,
    partner: ISupplier,
    shop: {
      name: string,
      guid: string
    }
  }
}


