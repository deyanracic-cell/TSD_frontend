import { Component, Output, EventEmitter } from '@angular/core';
import { PickingGoodsApiService } from '../../../services/picking-goods-api.service';

@Component({
  selector: 'app-pause',
  templateUrl: './pause.component.html',
})
export class PauseComponent {

  @Output()
  changeOn = new EventEmitter();

  _showWindow: boolean;
  txtBtn: string;
  classBtn: string;

  constructor(
    private pickingGoodsApiService: PickingGoodsApiService
  ) {
    this._showWindow = false;
    this.txtBtn = 'Возобновить отборку';
    this.classBtn = '';
  }

  open() {
    this.classBtn = '';
    this._showWindow = true;
  }

  confirm() {
    this.classBtn = 'disabled';
    this.pickingGoodsApiService.resumePicking().subscribe(
      (res: any) => {
        if (res.error === true) {
          console.warn(res.message);
          this.classBtn = '';
        } else {
          this.changeOn.emit({success: true});
          this._showWindow = false;
        }
      },
      (err: any) => {
        this.classBtn = '';
      }
    );
  }

}
