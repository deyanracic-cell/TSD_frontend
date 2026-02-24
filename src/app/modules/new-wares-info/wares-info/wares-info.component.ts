import {Component, OnInit} from '@angular/core';
import { WaresInfoService } from '../servises/wares-info.service';
import { SystemMessageService } from '../../shared/services/system-message.service';
import {ComponentHandlers, RequestHandle, ResponseHandle} from '../../../helpers/handlers';

@ComponentHandlers()
@Component({
  selector: 'app-wares-info',
  templateUrl: './wares-info.component.html',
  styleUrls: ['./wares-info.component.scss']
})
export class WaresInfoComponent implements OnInit {

  handleMessage: MessageHandler;

  load = false;

  errorMessages: any = {
    err1c: 'Ошибка запроса в 1С',
    errAutoOrdering: 'Ошибка запроса в автозаказе'
  };

  _barcode: any;

  waresInfo: any = {
    amount: 0,
    amountStorage: 0,
    amountSale: 0,
    price: 0,
    averagePrice: 0, // TODO Сделать API
    wareName: '',
    unitName: 'шт',
    pallet: [],
    sales: 0,

    shipping: 0, // TODO Сделать API
    discount: 0 // TODO Сделать API
  };

  constructor(
    private _waresInfoResource: WaresInfoService,
    private systemMessageService: SystemMessageService,
  ) {}

  private onLoad(param: boolean) {
    if (param) {
      this.load = true;
      this.systemMessageService.clearMessages();
    } else {
      this.load = false;
    }
  }

  private getWaresInfo(barcode: string) {
    this.onLoad(true);
    this._waresInfoResource
      .getWaresInfo(barcode)
      .subscribe(
        (res: any) => {
          if (res.error === false) {
            // console.log(res);
            this.waresInfo.wareName = res.wares.WNAME;
            this.waresInfo.amount = parseInt(res.wares.RESTAMOUNT);
            this.getWaresRestSiteInfo(barcode);
            this.getWaresCurerrentPrice(res.wares.WCODE);
            // !
            this.getDiscount(res.wares.WCODE);
            this.getWaresShipping(res.wares.WCODE);
            this.onLoad(false);
          } else {
              this.handleMessage(res['message']);
              this.onLoad(false);
          }
        },
        (err: any) => {
          this.handleMessage(this.errorMessages.errAutoOrdering);
          this.onLoad(false);
        }
      );
  }

  private getWaresCurerrentPrice(warescode: any) {
    this._waresInfoResource.getCurrentDataCashier(warescode).subscribe(
      (res: any) => {
        let price: string | number = 0;
        this.waresInfo.sales = res[0].amount || 0;
        if (res[0].price) {
           price = JSON.stringify(parseInt(res[0].price) / 100).slice(0, -1);
        }
        this.waresInfo.price = `${price} / ${this.waresInfo.unitName}`;
      },
      (err: any) => this.handleMessage(this.errorMessages.err1c)
    );
  }

  getWaresShipping(warescode: any) {
    this._waresInfoResource.getShipping(warescode).subscribe(
       (res: any) => {
        // this.waresInfo.shipping
       }
    );
  }

  getDiscount(warescode: any) {
    this._waresInfoResource.getDiscount(warescode).subscribe(
       (res: any) => {
        // this.waresInfo.shipping = res;
       },
       (err: any) => this.handleMessage(this.errorMessages.errAutoOrdering),
    ) ;
  }

  private getWaresRestSiteInfo(code: string) {
    this._waresInfoResource
      .getRestSiteInfo(code)
      .subscribe(
        (res: any) => this.handleGetRestSiteInfo(res),
        (err: any) => this.handleMessage(this.errorMessages.err1c),
      );
  }

  @ResponseHandle()
  private handleGetRestSiteInfo(ans: Object): void {
    const amounts = ans['data'].map((x, n) => x.amount);
    this.waresInfo.amountStorage = amounts.reduce((x, n) => x + n, 0);
    this.waresInfo.amountSale = (this.waresInfo.amount > this.waresInfo.amountStorage) ? this.waresInfo.amount -
      this.waresInfo.amountStorage : 0;
    this.waresInfo.pallet = ans['data'];
  }

  changeOn(event: any): void {
    this._barcode = event.value;
    this.systemMessageService.clearMessages();
    this.getWaresInfo(event.value);
  }

  onScan(value) {
    this.changeOn({value})
  }

  ngOnInit() {}

}
