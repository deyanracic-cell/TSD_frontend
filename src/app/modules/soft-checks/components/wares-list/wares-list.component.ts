import { Component, OnInit } from '@angular/core'

import { CartService } from '../../services/cart.service';
import { Router, ActivatedRoute } from '@angular/router';

import { SystemMessageService } from '../../../shared/services/system-message.service'

@Component({
  selector: 'app-wares-list',
  templateUrl: './wares-list.component.html',
  styleUrls: ['./wares-list.component.css']
})
export class WaresListComponent implements OnInit {

  constructor(
    public cartService: CartService,
    private router: Router,
    private route: ActivatedRoute,
    private msgService: SystemMessageService
  ) { }

  ngOnInit() {
  }

  removeWaresFromList(wares: Object): void {
    this.cartService.removeWaresFromLocalList(wares)
  }

  handleFind(event: object): void {
    this.msgService.clearMessages()
    const barcode: string = event['value'];

    this.cartService
        .getBuyerInfo(barcode)
        .subscribe(
          (res: Object) => this.handleGoodAnswerBarcodeInfo(res),
          (err: Object) => this.handleBadAnswerBarcodeInfo(err)
        );
  }

  onScan(value) {
    this.handleFind({value})
  }

  private handleGoodAnswerBarcodeInfo(ans: any): void {
    if (ans['data'].length === 1) {
      const wares: Object = {};
      wares['name'] = ans['data'][0]['waresname'];
      wares['price'] = ans['data'][0]['price']
      wares['code'] = ans['data'][0]['warescode']
      wares['barcode'] = ans['data'][0]['waresbarcode']
      wares['unit'] = ans['data'][0]['measure_code']
      if (wares['unit'] === 'кг') {
        wares['amount'] = ans['data'][0]['waresamount']
      } else {
        wares['amount'] = 1000
      }
      wares['sigma'] = ans['data'][0]['waressumma']
      wares['waresamount'] = ans['data'][0]['waresamount']

      this.cartService.pushInWaresList(wares)
      // this.cartService.lastWares = wares;

      this.router.navigate(['wares'], {relativeTo: this.route.parent});
    }
  }

  private handleBadAnswerBarcodeInfo(ans: any): void {
    this.msgService.systemErrorMessage = 'Ошибка получения ШК товара с сервера'
  }

  createCheck(): void {
    if (this.cartService.waresList.length > 0) {
      // this.cartService
      //     .createCheck()
      //     .subscribe(
      //       (res: any) => this.handleGoodAnswerCreateCheck(res),
      //       (err: any) => this.handleBadAnswerCreateCheck(err)
      //     )
      this.sendWaresToCheck()
    } else {
      this.msgService.systemErrorMessage = 'Нельзя создать пустой чек';
    }
  }

  // private handleGoodAnswerCreateCheck(ans: Object): void {
  //   this.sendWaresToCheck()
  // }

  // private handleBadAnswerCreateCheck(ans: Object): void {
  //   this.msgService.systemErrorMessage = 'Чек не было'
  // }

  private sendWaresToCheck(): void {
    this.msgService.clearMessages()
    this.cartService
        .sendWaresToCheck()
        .subscribe(
          (res: any) => this.handleGoodAnswerSendWaresToCheck(res),
          (err: any) => this.handleBadAnswerSendWaresToCheck(err)
        )
  }

  private handleGoodAnswerSendWaresToCheck(ans: Object): void {
    if (ans['errMsg'] === null) {
      this.cartService.waresList = []
      this.cartService.lastWares = {}
      this.msgService.systemSuccessMessage = 'Создан чек: ' + this.cartService.prefix + ans['data'][0]['barcode']
      this.router.navigate(['check-list'], {relativeTo: this.route.parent})
    } else {
      this.msgService.systemErrorMessage = ans['errMsg']
    }
  }

  private handleBadAnswerSendWaresToCheck(and: Object): void {
    this.msgService.systemErrorMessage = 'Ошибка отправки данных на сервер'
  }

  return(): void {
    this.router.navigate(['check-list'], {relativeTo: this.route.parent})
  }

}
