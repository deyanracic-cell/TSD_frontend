import { Injectable } from '@angular/core';

@Injectable()
export class SalesReportDataService {
  _dateSelector: any;
  _segmentData: Array<any>;
  _sumArt: any;
  _dateFrom: any;
  _dateTo: any;
  _curTime: any;
  _ratingParams: any;
  _mode: any;
  _dataMy: any;
  _data: any = {};
  _sourceDin: boolean;
  _segCode: number;
  _compCheck: string;
  _dateComp: string;

  private _ddLflVal: string;
  get ddLfl(): string {return this._ddLflVal}
  set ddLfl(value: string) {this._ddLflVal = value}

  private _modVal: string;
  get mod():string {return this._modVal}
  set mod(value: string) {this._modVal = value}

  private _shopNameVal: string;
  get shopName(): string {return this._shopNameVal}
  set shopName(value: string) {this._shopNameVal = value}

  private _myDivisionVal: string;
  get myDivision(): string {return this._myDivisionVal}
  set myDivision(value: string) {this._myDivisionVal = value}

  private _showByDivVal: boolean;
  get _showByDiv(): boolean {return this._showByDivVal}
  set _showByDiv(value: boolean) {this._showByDivVal = value}

  private _availableMainstreamVal: Array<Object>;
  get availableMainstream(): Array<Object> {return this._availableMainstreamVal}
  set availableMainstream(value: Array<Object>) {this._availableMainstreamVal = value}

  private _chosenMainstreamVal: Object;
  get chosenMainstream(): Object {return this._chosenMainstreamVal}
  set chosenMainstream(value: Object) {this._chosenMainstreamVal = value}

  private _segmentsVal: Array<Object>;
  get segmentsAvailable(): Array<Object> {return this._segmentsVal}
  set segmentsAvailable(value: Array<Object>) {this._segmentsVal = value}
  public clearSegmentData () {
    return this._segmentsVal = undefined
  }

  constructor() { }

  private getdateSelector (value: any) {
    this._dateSelector = value
  }
  public setDateSelector(value: any): any {
    return this.getdateSelector(value)
  }
  private getSumArt (value: any) {
    this._sumArt = value
  }
  public setSumArt(value: any): any {
    return this.getSumArt(value)
  }
  private getSegmentData (value: any) {
    this._segmentData = value
  }
  public setSegment(value: any): any {
    return this.getSegmentData(value)
  }

  private getDateFrom (value: any) {
    this._dateFrom = value
  }
  public setDateFrom(value: any): any {
    return this.getDateFrom(value)
  }
  private getDateTo (value: any) {
    this._dateTo = value
  }
  public setDateTo(value: any): any {
    return this.getDateTo(value)
  }
  private getCurTimeData (value) {
    this._curTime = value;
  }
  public setCurTime(value: any): any {
    return this.getCurTimeData(value)
  }
  private getModeData (value) {
    this._mode = value
  }
  public setMode(value: any): any {
    return this.getModeData(value)
  }
  private getRatingParams (value) {
    this._ratingParams = value
  }
  public setRatingParams(value: any): any {
    return this.getRatingParams(value)
  }
  private getSourceDin (value) {
    this._sourceDin = value
  }
  public setSourceDin(value: any): any {
    return this.getSourceDin(value)
  }
  private getDataMy (value) {
    this._dataMy = value
  }
  public setDataMy(value: any): any {
    return this.getDataMy(value)
  }
  private getSegCode (value) {
    this._segCode = value
  }
  public setSegCode(value: any): any {
    return this.getSegCode(value)
  }
  private getCompCheck (value) {
    this._compCheck = value
  }
  public setCompCheck(value: any): any {
    return this.getCompCheck(value)
  }
  private getDateComp (value) {
    this._dateComp = value
  }
  public setDateComp(value: any): any {
    return this.getDateComp(value)
  }

}

