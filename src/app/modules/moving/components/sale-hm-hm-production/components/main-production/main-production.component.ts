import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { filter, switchMap } from "rxjs/operators";
import { RequestBlockScreenComponent } from "../../../../../shared/components/request-block-screen/request-block-screen.component";
import { BarcodeService } from "../../../../../shared/services/barcode.service";
import { SystemMessageService } from "../../../../../shared/services/system-message.service";
import { ApiProductionService } from "../../../../services/api.production.service";
import { StoreProductsService } from "../../../../store/store-products.service";
import { Observable } from "rxjs";
import { IHttpActiveMoveProduction } from "../../../../models/production/move-production";
import { ApiCommonService } from "../../../../services/api.common.service";

@Component({
  selector: 'app-main',
  templateUrl: './main-production.component.html',
  styleUrls: ['./main-production.component.scss']
})
export class MainProductionComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent

  constructor(private router: Router,
              private route: ActivatedRoute,
              private barcodeService: BarcodeService,
              private api: ApiProductionService,
              private commonApi: ApiCommonService,
              private store: StoreProductsService,
              private sms: SystemMessageService) {
  }

  ngOnInit() {
    this.rbs.setDownloadScreen();
    this.GetActiveInternalOrder()
      .subscribe(
        res => {
          if (res.data.guid) {
            this.store.internalMoveProduction = res.data;
            this.router.navigate(['production-list'], {
              relativeTo: this.route.parent,
            })
          }
          this.rbs.finalScreen();
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.mes || error.message;
        })
  }

  back() {
    window.history.back();
  }

  GetActiveInternalOrder(): Observable<IHttpActiveMoveProduction> {
    return this.api.GetInternalMoveProductionActive(this.commonApi.getUserId());
  }

  onScan(value) {
    this.changeOn({ value });
  }

  changeOn(scanned: { value: string }): void {
    this.rbs.setDownloadScreen();
    this.barcodeService.identifyBarcode(scanned.value)
      .pipe(
        filter(res => {
          if (res.error) {
            this.rbs.finalScreen();
            this.sms.systemErrorMessage = res.mes;
            return false
          }
          return true;
        }),
        filter(res => {
          if (res.barcodetype === 'WARES') {
            return true;
          }
          this.rbs.finalScreen();
          throw new Error('Отсканирован неверный тип штрихкода');
        }),
        switchMap(() => this.api.GetListInternalOrder(scanned.value, this.commonApi.getUserId()))
      )
      .subscribe(
        res => {
          if (res.data.length) {
            this.router.navigate(['document-selection'], {
              relativeTo: this.route.parent,
              queryParams: { scanned: scanned.value }
            })
          } else {
            this.sms.systemErrorMessage = 'Для данного товара отсутствуют документы ВЗ';
          }
          this.rbs.finalScreen();
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.message || error.mes;
        }
      );
  }
}
