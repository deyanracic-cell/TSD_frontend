import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { switchMap, tap } from "rxjs/operators";
import { ApiProductionService } from "../../../../services/api.production.service";
import { SystemMessageService } from "../../../../../shared/services/system-message.service";
import { RequestBlockScreenComponent } from "../../../../../shared/components/request-block-screen/request-block-screen.component";
import { StoreProductsService } from "../../../../store/store-products.service";
import { ApiCommonService } from "../../../../services/api.common.service";

@Component({
  selector: 'app-document-selection',
  templateUrl: './document-selection.component.html',
  styleUrls: ['./document-selection.component.scss']
})
export class DocumentSelectionComponent implements OnInit {


  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent

  constructor(private router: Router,
              private route: ActivatedRoute,
              private api: ApiProductionService,
              private commonApi: ApiCommonService,
              public store: StoreProductsService,
              private sms: SystemMessageService) {
  }

  ngOnInit() {
    this.rbs.setDownloadScreen();
    this.route.queryParams
      .pipe(
        switchMap((params: { scanned: string }) => this.api.GetListInternalOrder(params.scanned, this.commonApi.getUserId())),
        tap(res => this.store.internalOrderList = res.data)
      )
      .subscribe(
        () => {
          if (this.store.internalOrderList.length === 1) {
            this.selectDocument(this.store.internalOrderList[0].guid)
          }
          this.rbs.finalScreen();
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.message || error.mes;
        }
      )
  }

  selectDocument(guid: string) {
    this.rbs.setDownloadScreen();
    this.api.CreateInternalMoveProduction({
      userid: this.commonApi.getUserId(),
      type: "INTERNALORDER",
      guid
    })
      .subscribe(res => {
        this.store.internalMoveProduction = res.data;
        this.router.navigate(['production-list'], {
          relativeTo: this.route.parent
        })
        this.rbs.finalScreen();
      },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.message || error.mes;
        })
  }

  back() {
    window.history.back();
  }

}
