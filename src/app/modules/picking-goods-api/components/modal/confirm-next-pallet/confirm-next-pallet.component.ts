import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-confirm-next-pallet',
  templateUrl: './confirm-next-pallet.component.html',
})
export class ConfirmNextPalletComponent {

  @Output()
  changeOn = new EventEmitter();

  _showWindow: boolean;
  messages: Array<any>;

  private txtBtn1: string;
  private txtBtn2: string;
  private wares: any;
  private quantity: number;
  private header: string;

  constructor() {
    this._showWindow = false;

    this.header = 'Подтвердите переход к новому паллету';
    this.txtBtn1 = 'Подтвердить';
    this.txtBtn2 = 'Отмена';
    this.messages = [];
    this.messages['remove'] = 'отсутствует на паллете';
    this.messages['relocate'] = 'не хватает на паллете';
    this.messages['unknown'] = 'не известная проблема';

    this.wares = {};
    this.quantity = 0;
  }

  public open(wares: any): void {
    this.wares = wares;
    this._showWindow = true;
  }

  private confirm(): void {
    this.changeOn.emit({
      confirm: true,
    });
    this._showWindow = false;
  }

  private close(): void {
    this._showWindow = false;
  }

}
