import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common'
import { SystemMessageService } from '../../../../modules/shared/services/system-message.service'

import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-wares',
  templateUrl: './wares.component.html',
  styleUrls: ['./wares.component.css']
})
export class WaresComponent implements OnInit {

  newWares: Object;
  amount: number

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public cartService: CartService,
    private location: Location,
    private msgService: SystemMessageService
  ) { }

  ngOnInit(): void {
    this.amount = this.cartService.lastWares['amount']
  }

  calculate(argument: number): void {
    this.amount += argument;
  }

  goTo(route: string): void {
    // this.cartService.lastWares['amount'] = this.amount
    // this.cartService.pushInWaresList()
    this.router.navigate([route], {relativeTo: this.route.parent});
  }

  back(): void {
    this.cartService.decrementAmountOfWares()
    this.location.back()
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

  onScan(barcode) {
    this.handleFind({value: barcode})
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
    } else {
      this.msgService.systemErrorMessage = 'Несколько номенклатур привязано к данному ШК'
    }
  }

  private handleBadAnswerBarcodeInfo(ans: any): void {
    this.msgService.systemErrorMessage = 'Ошибка получения данных штрихкода с сервера'
  }

}
