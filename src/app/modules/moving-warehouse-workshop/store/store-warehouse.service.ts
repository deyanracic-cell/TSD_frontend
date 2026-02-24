import { Injectable } from '@angular/core';
import { RestService } from "../../shared/services/rest.service";
import { ICreateMovingFromWarehouse,
         IMovingFromWarehouse,
         IWarehouseRequirement,
         IWarehouseRequirementWare,
         IWareRest,
         IWorckshop } from '../models/warehouse';


@Injectable({
  providedIn: 'root'
})
export class StoreWarehouseService {

  private _workshops: IWorckshop[] = [];
  private _warehouseRequirements: IWarehouseRequirement[] = [];
  private _createMovingFromWarehouse: ICreateMovingFromWarehouse = {
     userid: this._rest.auth.id,
     guid: "",
     type: "StorageRequriment",
     workshop: 0
  };
  private _movingFromWarehouse: IMovingFromWarehouse = {guid: "", type: "", number: 0};
  private _warehouseRequirementWares: IWarehouseRequirementWare[] = [];

  wareRestList: IWareRest[] = [];
  selectedWorckshop: IWorckshop = {name: "", code: ""}
  scannedWare: IWarehouseRequirementWare = {
    code: "",
    name: "",
    unitName: "",
    plan: 0,
    fact: 0,
    rest: 0,
  };
  scannedWareRest: IWareRest = {code: "", rest: Infinity, sum: 0};
  waresBarcode: string;
  warehouseRequirement: IWarehouseRequirement;
  isFlow: boolean = false;

  constructor( private _rest: RestService) {}

  get warehouseRequirements(): IWarehouseRequirement[] {
    return this._warehouseRequirements
  }
  set warehouseRequirements(warehouseRequirements: IWarehouseRequirement[]){
    this._warehouseRequirements = warehouseRequirements
  }
  get workshops(): IWorckshop[] {
    return this._workshops
  }
  set workshops(warehouseRequirements: IWorckshop[]){
    this._workshops = warehouseRequirements
  }


  get createMovingFromWarehouse(): ICreateMovingFromWarehouse {
    return this._createMovingFromWarehouse
  }
  set createMovingFromWarehouse(warehouseRequirements: ICreateMovingFromWarehouse){
    this._createMovingFromWarehouse = warehouseRequirements
  }


  get movingFromWarehouse(): IMovingFromWarehouse {
    return this._movingFromWarehouse
  }
  set movingFromWarehouse(movingFromWarehouse: IMovingFromWarehouse){
    this._movingFromWarehouse = movingFromWarehouse
  }


  get warehouseRequirementWares(): IWarehouseRequirementWare[] {
    return this._warehouseRequirementWares
  }
  set warehouseRequirementWares(warehouseRequirementWare: IWarehouseRequirementWare[]){
    this._warehouseRequirementWares = warehouseRequirementWare
  }


  setCodeOfWorkshop(code: number) {
     this.createMovingFromWarehouse.workshop = code
  }

  updateGuidMovingFromTheWarehouse (guid: string) {
    this.createMovingFromWarehouse.guid = guid
  }


}
