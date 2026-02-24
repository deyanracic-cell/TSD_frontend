import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { RequestBlockScreenComponent } from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import { SelectReceiptServicec } from '../../services/select-receipt.service'
import { RestService } from "app/modules/shared/services/rest.service";
import { SystemMessageService } from "app/modules/shared/services/system-message.service";
import { filter, tap } from "rxjs/operators";
import { ApiReceiptService } from "../../services/api-receipt.service";
import { CommonReceiptService } from "../../services/common.service";
import { StorePalletsReceiptService } from "../../store/store-pallets-receipt.service";
import { StoreReceiptService } from "../../store/store-receipt.service";
import { ConfirmationType, IHttpConfirmationOrderList } from "../../models/receipt";

@Component({
  selector: "choice-order-confirmation",
  templateUrl: "./choice-order-confirmation.component.html",
  styleUrls: ["./choice-order-confirmation.component.css"],
})
export class СhoiceOrderConfirmationСomponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  ConfirmationType = ConfirmationType
  pathForRedirect: string = "";
  selectReceipt = ''

  constructor(
    private _rest: RestService,
    public apiServices: ApiReceiptService,
    public store: StoreReceiptService,
    private sms: SystemMessageService,
    private route: ActivatedRoute,
    public commonServices: CommonReceiptService,
    public palletsStore: StorePalletsReceiptService,
    public receiptService: SelectReceiptServicec,
  ) {}

  ngOnInit() {
    this.selectReceipt = this.receiptService.getNumberReceipt
    if (this.selectReceipt === '') {
      this.commonServices.redirect('menu-receipt', this.route);
    } else {
      this.store.selectedConfirmationType = ConfirmationType.none
      this.palletsStore.clearPalletsStates();
    }
  }

  selectConfirmation(selectName: ConfirmationType) {
    this.store.selectedConfirmationType = selectName;
  }

  flowError(error) {
    this.rbs.finalScreen();
    this.sms.systemErrorMessage = error.message || error;
  }

  getConfirmationOrdersSuccess(res) {
    this.rbs.finalScreen();
    this.store.confirmationsOfProvider = res.data;
    this.commonServices.redirect(this.pathForRedirect, this.route);
  }

  subscriptionToReceiveOrderConfirmation(value: string, type: string) {
    this.apiServices
      .getConfirmationOrder(String(this._rest.auth.id), value, type)
      .pipe(
        filter((res) => this.commonServices.isReturnGeneralError(res)),
        tap((res: IHttpConfirmationOrderList) => {
          if (this.palletsStore.checkDuplCodeTTH(value)) {
            this.palletsStore.setCountCheck = this.palletsStore.checkCount(res)
          }
        })
      )
      .subscribe(
        (res) => this.getConfirmationOrdersSuccess(res),
        (error) => this.flowError(error)
      );
  }

  choiceConfirmationOrder(value: string) {
    this.pathForRedirect = "order-confirmation-list";

    switch (this.store.selectedConfirmationType) {
      case ConfirmationType.provider:
      case ConfirmationType.confirmation:
      case ConfirmationType.alcohol:
      case ConfirmationType.combinate:
      case ConfirmationType.routeList:
        this.subscriptionToReceiveOrderConfirmation(value, this.store.selectedConfirmationType);
        break;

      case ConfirmationType.nomenclature:
        this.palletsStore.isScannedByPallet = true;
        this.palletsStore.addPallet(value);
        this.subscriptionToReceiveOrderConfirmation(value, ConfirmationType.nomenclature);
        break;

      default:
        this.rbs.finalScreen();
        this.sms.systemErrorMessage =
          "Выберете по какому признаку искать подтверждение заказа";
        break;
    }
  }

  scan(scanned: { value: string }) {
    this.rbs.setDownloadScreen();
    if (scanned.value) {
      this.choiceConfirmationOrder(scanned.value);
    } else {
      this.rbs.finalScreen();
      this.sms.systemErrorMessage = "Введите значение";
    }
  }

  onScan(value) {
    this.scan({ value });
  }
}
