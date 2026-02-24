
export interface IWarehouseRequirement {
    type: string;
    guid: string;
    date: string;
    number: string;
    storage: string;
}

export interface IWorckshop {
    code: string;
    name: string;
}

export interface ICreateMovingFromWarehouse {
    userid: number;
    workshop: number;
    type: string;
    guid: string;
}

export interface IMovingFromWarehouse {
    type: string;
    guid: string;
    number: number;
}

export interface IChangeWare {
    type: string,
    guid: string,
    flowMode: boolean,
    waresBarcode: string,
    quantity: number,
    unit: string
}

export interface IWarehouseRequirementWare{
    code: string,
    name: string,
    unitName: string,
    plan: number,
    fact: number,
    rest: number,
}

export interface IParamsRestWares{
    userid: number,
    period: string,
    wares: Array<string>,
    warehouses: Array<number>
}

export interface IWareRest {
    code: string,
    rest: number,
    sum: number
}

export interface IGetActiveMovingFromWarehouseParams{
    userid: number;
    workshop: number;
    guid: string;
}

export interface IHttpWaresRests {
    error: boolean;
    errorCode: number;
    mes: string;
    data: IWareRest[];
}

export interface IHttpwarehouseRequirements {
    error: boolean;
    errorCode: number;
    mes: string;
    data: IWarehouseRequirement[];
}

export interface IHttpWorckshops {
    error: boolean;
    errorCode: number;
    mes: string;
    data: IWorckshop[];
}

export interface IHttpMovingFromWarehouse {
    error: boolean;
    errorCode: number;
    mes: string;
    data: IMovingFromWarehouse;
}

export interface IHttpWarehouseRequirementWares {
    error: boolean;
    errorCode: number;
    mes: string;
    data: {wares: IWarehouseRequirementWare[]};
}

