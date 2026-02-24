import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiWareService } from "../../../../services/api.ware.service";
import { ApiCommonService } from "../../../../services/api.common.service";
import { map, switchMap, tap } from "rxjs/operators";
import { of } from "rxjs";
import { IShop } from "../../../../models/ware/shops";
import { RequestBlockScreenComponent } from "../../../../../shared/components/request-block-screen/request-block-screen.component";
import { SystemMessageService } from "../../../../../shared/services/system-message.service";
import { ActivatedRoute, Router } from "@angular/router";
import { StoreWareService } from "../../../../store/store-ware.service";

@Component({
  selector: 'app-hm-selection-ware',
  templateUrl: './hm-selection-ware.component.html',
  styleUrls: ['./hm-selection-ware.component.scss']
})
export class HmSelectionWareComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;

  shops: IShop[] = [];

  constructor(private api: ApiWareService,
              private commonApi: ApiCommonService,
              private sms: SystemMessageService,
              private store: StoreWareService,
              private route: ActivatedRoute,
              private router: Router) {
  }

  ngOnInit() {
    this.store.scannedSite = { barcode: '', sitecode: '', barcodeOfsite: '', palletBarcode: ''};
    this.rbs.setDownloadScreen();
    this.api.GetActiveInternalMoveWares(this.commonApi.getUserId())
      .pipe(
        switchMap(res => {
          if (!res.data) {
            return this.api.GetShops()
              .pipe(
                map(res0 => {
                  this.shops = res0.shops;
                  this.shops.sort((a, b) => (a.name > b.name) ? 1 : -1);
                  return res;
                })
              )
          }
          return of(res);
        }),
        switchMap(res => {
          if (res.data) {
            return this.api.GetRowsOnMovingPallet(res.data.guid)
              .pipe(
                tap(res0 => {
                  this.store.internalMoveWares = res0.data;
                  this.router.navigate(['wares-list'], { relativeTo: this.route.parent });
                })
              )
          }
          return of(res);
        })
      )
      .subscribe(
        res => {
          this.rbs.finalScreen();
          if (res.error) {
            this.sms.systemErrorMessage = res.mes;
          }
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.mes || error.message;
        });
  }

  createDocument(shop: IShop) {
    this.rbs.setDownloadScreen();
    this.api.CreateDocument({ shopid: shop.id, userid: this.commonApi.getUserId() })
      .subscribe(
        res => {
          this.store.internalMoveWares = res.data;
          this.store.alienWares = [];
          this.store.allWares = [];
          this.store.internalMoveWares.waresSet = [];
          this.rbs.finalScreen();
          this.router.navigate(['wares-list'], { relativeTo: this.route.parent });
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.mes || error.message;
        });
  }

}

