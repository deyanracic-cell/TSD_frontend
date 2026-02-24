import { Component, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-pallet-twice',
  templateUrl: './pallet-twice.component.html',
  styleUrls: ['./pallet-twice.component.css']
})
export class PalletTwiceComponent implements OnInit {

  @Output()
  changeOn = new EventEmitter();

  _showWindow: boolean;
  pallet: Object;

  constructor() { }

  ngOnInit() {
    this._showWindow = false;
    this.pallet = {
      barcode: undefined
    };
  }

  public showWindow(pallet: Object): void {
    this.pallet = pallet;
    this._showWindow = true;
  }

  handleClick(mode: string): void {
    this.changeOn.emit({
      value: mode
    });
    this._showWindow = false;
  }

}
