import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { CartService } from '../../services/cart.service';
import { SystemMessageService } from '../../../shared/services/system-message.service'

export const enum Day {
  today = 'today',
  yesterday = 'yesterday',
  new = 'new'
}

@Component({
  selector: 'app-check-list',
  templateUrl: './check-list.component.html',
  styleUrls: ['./check-list.component.css']
})
export class CheckListComponent implements OnInit {

  active1: string
  active2: string

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public cartService: CartService,
    private msgService: SystemMessageService
  ) { }

  ngOnInit() {
    this.cartService.checks = []
    this.getCheckList()
    this.active1 = 'btn-default'
    this.active2 = 'btn-primary'
  }

  private getCheckList(day: Day = Day.today): void {
    this.cartService
      .getCheckList(day)
      .subscribe(
        (res: any) => this.handleGoodAnswerGetCheckList(res),
        (err: any) => this.handleBadAnswerGetCheckList(err)
      );
  }

  private handleGoodAnswerGetCheckList(ans: any): void {
    if (ans['data'].length > 0) {
      this.cartService.checks = ans['data'];
      this.cartService.prefix = ans['prefix']
    } else {
      this.msgService.systemErrorMessage = 'За сегодня чеков еще нет'
    }
  }

  private handleBadAnswerGetCheckList(ans: any): void {
    this.msgService.systemErrorMessage = 'Ошибка получения списка чеков от сервера'
  }

  viewCheck(check: Object): void {
    this.cartService.activeCheck = check
    this.router.navigate(['view-check', check['barcode'], check['id']], {relativeTo: this.route.parent});
  }

  handleBtnClick(day: string): void {
    this.cartService.checks = []

    if (day === Day.new) {
      this.createNewCheck()
    } else if (day === Day.today) {
      this.getCheckList(day)
      this.active1 = 'btn-default'
      this.active2 = 'btn-primary'
    } else if (day === Day.yesterday) {
      this.getCheckList(day)
      this.active1 = 'btn-primary'
      this.active2 = 'btn-default'
    }
  }

  private createNewCheck(): void {
    this.cartService.activeCheck = {}
    this.cartService.waresList = []
    this.router.navigate(['wares-list'], {relativeTo: this.route.parent})
  }

  showBarcode(barcode: string): void {
    this.router.navigate(['barcode-screen', this.cartService.prefix + barcode], {relativeTo: this.route.parent})
  }
}
