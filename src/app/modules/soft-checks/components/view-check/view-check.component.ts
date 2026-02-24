import { Component, OnInit } from '@angular/core';
import { Router, Route, ParamMap, ActivatedRoute } from '@angular/router'
import { CartService } from '../../services/cart.service'
import { SystemMessageService } from '../../../shared/services/system-message.service'
import { Location } from '@angular/common'

import 'rxjs/add/operator/switchMap'

@Component({
  selector: 'app-view-check',
  templateUrl: './view-check.component.html',
  styleUrls: ['./view-check.component.css']
})
export class ViewCheckComponent implements OnInit {

  waresList: Array<Object>
  barcode: string

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public cartService: CartService,
    private msgService: SystemMessageService,
    private location: Location
  ) { }

  ngOnInit() {
    this.waresList = []
    this.barcode = ''

    this.route.paramMap.switchMap(
      (params: ParamMap) => {
        return params.get('barcode')
      }
    ).subscribe(
      (res: string) => this.barcode += res
    )

    this.getCheckWaresList()
  }

  private getCheckWaresList(): void {
    this.msgService.clearMessages()
    this.cartService.getWaresList(this.cartService.activeCheck['id'])
        .subscribe(
          (res: any) => this.handleGoodAnswerGetCheckWaresList(res),
          (err: any) => this.handleBadAnswerGetCheckWaresList(err)
        )
  }

  private handleGoodAnswerGetCheckWaresList(ans: Object): void {
    this.waresList = ans['data']
  }

  private handleBadAnswerGetCheckWaresList(ans: Object): void {
    this.msgService.systemErrorMessage = 'Ошибка получения списка позиций чека'
  }

  return(): void {
    this.location.back()
  }

  showBarcode(): void {
    this.router.navigate(['barcode-screen', this.cartService.prefix + this.barcode], {relativeTo: this.route.parent})
  }

  getTotal(): number {
    let summ = 0

    for (const wares of this.waresList) {
      summ += wares['quantity'] / 1000 * wares['price'] / 100
    }

    return summ
  }

}
