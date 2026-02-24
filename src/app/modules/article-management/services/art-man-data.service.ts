import { Injectable } from '@angular/core';

@Injectable()
export class ArtManDataService {
  private _barcodeVal: string;
  get barcode(): string {return this._barcodeVal}
  set barcode(val: string) {this._barcodeVal = val}

  private _artDataVal: Array<any>;
  get _artData(): Array<any> {return this._artDataVal}
  set _artData(val: Array<any>) {this._artDataVal = val}

  private _artcodeVal: string;
  get _artcode(): string {return this._artcodeVal}
  set _artcode(val: string) {this._artcodeVal = val}

  // private _articleToDoVal: number;
  // get articleToDo(): number {return this._articleToDoVal}
  // set articleToDo(val: number) {this._articleToDoVal = val}




  constructor() { }

}
