import { Injectable } from '@angular/core';
import { IHttpWares } from 'app/modules/moving-warehouse-workshop/models/wares';
import {
  ConfirmationType,
  DiscrepanciesRow,
  IAlcoholWare,
  IConfirmationOrder,
  IDateOfWare,
  IHttpGetPallets,
  IPalletOfTask,
  IRouteAnomaliesResponseData,
  IUserTask,
  IWareOfReceipt,
  IWaresOfConfirmationOrder,
  ReasonDiscrepancie
} from '../models/receipt';
import {IJobStatus} from "../../../models/jobs";

@Injectable({
  providedIn: 'root'
})
export class StoreReceiptService {

  _userTask: IUserTask;

  palletsOfTask: IHttpGetPallets;
  palletOfTask: IPalletOfTask;

  dateOfWare: IDateOfWare
  startReceipt = false;

  discrepanciesRows: DiscrepanciesRow[]
  reasonDiscrepancies: ReasonDiscrepancie[]
  routesAnomalies: IRouteAnomaliesResponseData[]
  palletsAnomalies: IRouteAnomaliesResponseData[]
  selectedConfirmationType: ConfirmationType

  private _invoiceСonfirmation: string[];
  private _trustPallets: boolean;
  private _wareInfo: IHttpWares;
  private _waresOfConfirmationOrder: IWaresOfConfirmationOrder[] = [];
  private _confirmationsOfProvider: IConfirmationOrder[] = [];
  private _selectedWare: IWareOfReceipt;
  private _alcoholWare: IAlcoholWare;
  private _selectOrderGUID: string;
  private _errorTasks: IJobStatus[] = []


  get errorTasks(): IJobStatus[] {
    return this._errorTasks;
  }

  set errorTasks(errorTasks: IJobStatus[]) {
    this._errorTasks = errorTasks;
  }

  get selectedWare(): IWareOfReceipt {
    return this._selectedWare
  }
  set selectedWare(selectedWare: IWareOfReceipt) {
    this._selectedWare = selectedWare
  }


  get confirmationsOfProvider(): IConfirmationOrder[] {
    return this._confirmationsOfProvider
  }
  set confirmationsOfProvider(confirmationsOfProvider: IConfirmationOrder[]) {
    this._confirmationsOfProvider = confirmationsOfProvider
  }

  get waresOfConfirmationOrder(): IWaresOfConfirmationOrder[] {
    return this._waresOfConfirmationOrder
  }
  set waresOfConfirmationOrder(waresOfConfirmationOrder: IWaresOfConfirmationOrder[]) {
    this._waresOfConfirmationOrder = waresOfConfirmationOrder
  }

  get userTask(): IUserTask {
    return this._userTask
  }
  set userTask(userTask: IUserTask) {
    this._userTask = userTask
  }

  setPrinterGuidInUserTask(printerGuid: string) {
    this._userTask.printerGuid = printerGuid
  }

  get wareInfo(): IHttpWares {
    const defaultWareInfo: IHttpWares = {
      error: false,
      mes: "",
      errorCode: 0,
      barcode: "",
      barcodetype: "",
      data: {
        code: "",
        name: "",
        waresClass: "",
        quantity: 0,
        weightbarcode: false,
        alcohol: false,
        markedWare: false,
        compoundAlcohol: false,
        replenishment: false,
        withdrawalDate: "",
        markedWareDisable: false,
        unit: {
          name: "",
          ratio: 0,
          main: ""
        }
      }
    }
    return this._wareInfo ? this._wareInfo : defaultWareInfo
  }

  set wareInfo(wareInfo: IHttpWares) {
    this._wareInfo = wareInfo
  }


  get trustPallets(): boolean {
    return this._trustPallets
  }
  set trustPallets(trustPallets: boolean) {
    this._trustPallets = trustPallets
  }

  set invoiceСonfirmation(invoiceСonfirmationString: string[]) {
    this._invoiceСonfirmation = invoiceСonfirmationString
  }
  get invoiceСonfirmation(): string[] {
    return this._invoiceСonfirmation
  }

  set alcoholWare(alcoholWare: IAlcoholWare) {
    this._alcoholWare = alcoholWare
  }

  set saveSelectGUID(selectOrderGUID: string) {
    this._selectOrderGUID = selectOrderGUID
  }

  get getSelectGUID(): string {
    return this._selectOrderGUID
  }

  get alcoholWare(): IAlcoholWare {
    const defaultAlcoholWare = {
      data: [],
      count: 0,
      code: "",
      name: "",
    }
    return this._alcoholWare ? this._alcoholWare : defaultAlcoholWare
  }


  viewBarcode() {
    if (this.palletOfTask) {
      return this.palletOfTask.barcode
    }
  }

  setInvoiceСonfirmationStringToArray(invoiceСonfirmationString: string) {
    this.invoiceСonfirmation = invoiceСonfirmationString.split(":")[1].split(";")
  }

  clearStates() {
    this.userTask = null
    this.palletsOfTask = null
    this.palletOfTask = null;
    this.wareInfo = null
    this.dateOfWare = null;
    this.invoiceСonfirmation = null;
    this.trustPallets = null;
    this.wareInfo = null;
    this.waresOfConfirmationOrder = null;
    this.confirmationsOfProvider = null;
    this.selectedWare = null;
    this.alcoholWare = null;
    this.startReceipt = false;
    this.routesAnomalies = []
    this.palletsAnomalies = []
  }
}
