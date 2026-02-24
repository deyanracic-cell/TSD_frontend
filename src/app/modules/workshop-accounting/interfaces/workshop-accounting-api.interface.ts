export interface IErpResponce {
  id: string;
  code: string;
  name: string;
  rest: number;
}

export interface IErpRequest {
  id_n: string;
  id_p: string;
}

export interface IReleaseReflectionList extends IResponceHeader {
  data: IReleaseReflection[];
}

/// отражение выпуска
export interface IReleaseReflection {
  id: string
  num: string
  period: string
  userId: number;
  ware: string; // guid номенклатуры
  wareName: string;
  amount: number; // количество выпуска
  inWorkshop: IShop; // исходящий цех
  outWorkshop: IShop; // входящий цех
  container: IContainer; // используемая тара
  photo: string
}

export interface IContainerList extends IResponceHeader {
  data: IContainer[];
}

export interface IContainer {
  id: string;
  name: string;
  weight: number;
  photo: string;
}

export interface IShopList extends IResponceHeader {
  shopList: IShop[];
}

export interface IShop {
  id: string;
  name: string;
}

export interface IProductPlanList extends IResponceHeader {
  data: IProductPlan[];
}

export interface IProduct extends IResponceHeader {
  data: IProductPlan;
}

export interface IProductPlan extends IResponceHeader {
  id: string;
  period: string;
  nom: string;
  date: string;
  wasWork: boolean;
  workshops: IWorkshop[];
  wares: IWares[];
  requirements: IRequirements[];
}

export interface WaresInAndOutWorkshop {
  guid: string;
  code: string;
  name: string;
  inWorkshop: IWorkshopV2[];
  outWorkshop: IWorkshopV2[];
}

export interface IWorkshop {
  id: string;
  name: string;
}

export interface IWorkshopV2 {
  plan: number;
  id: string;
  name: string;
}

export interface IRequirements {
  code: string;
  name: string;
  workshop: IWorkshop;
  plan: number;
}

export interface IWares {
  guid: string;
  code: string;
  name: string;
  workshop: IWorkshop;
  plan: number;
  amount: number;
  photo: string;
  remaining: number;
}

export interface IResponceHeader {
  error: boolean;
  mes: string;
  errorCode: number;
}

export interface IWeigth extends IResponceHeader {
  data: number;
}
