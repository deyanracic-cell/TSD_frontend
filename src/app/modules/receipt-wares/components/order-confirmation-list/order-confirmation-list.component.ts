import {Component, OnInit, ViewChild} from "@angular/core";
import {ActivatedRoute} from "@angular/router";

import {RequestBlockScreenComponent} from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import {RestService} from "app/modules/shared/services/rest.service";
import {SystemMessageService} from "app/modules/shared/services/system-message.service";
import {filter, finalize, tap} from "rxjs/operators";
import {
  ConfirmationType,
  IConfirmationOrder,
  IHttpConfirmationOrderList,
  IHttpStartUserTaskResponse,
  IRouteAnomaly,
  IRoutesAnomaly,
} from "../../models/receipt";
import {ApiReceiptService} from "../../services/api-receipt.service";
import {CommonReceiptService} from "../../services/common.service";
import {StorePalletsReceiptService} from "../../store/store-pallets-receipt.service";
import {StoreReceiptService} from "../../store/store-receipt.service";
import {AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn} from "@angular/forms";
import {SelectReceiptServicec} from "../../services/select-receipt.service";

const routesValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const sealFormControl = control.get("sealFormControl");
  const anomalyFormControl = control.get("anomalyFormControl");

  return (!sealFormControl || !sealFormControl.value) &&
  (!anomalyFormControl || !anomalyFormControl.value)
    ? {sealFormControl: true}
    : null;
};

@Component({
  selector: "choice-order-confirmation",
  templateUrl: "./order-confirmation-list.component.html",
  styleUrls: ["./order-confirmation-list.component.css"],
})
export class OrderConfirmationListComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  formGroup: FormGroup;
  ConfirmationType = ConfirmationType

  confirmationsSet = [];
  uniqueRoutes: IRoutesAnomaly[] = [];

  selectedConfirmation: {} = {};
  codeError = 1
  crossdock: boolean;

  selectReceipt = ''

  constructor(
    private fb: FormBuilder,
    public commonServices: CommonReceiptService,
    public apiServices: ApiReceiptService,
    private _rest: RestService,
    private sms: SystemMessageService,
    public store: StoreReceiptService,
    public palletsStore: StorePalletsReceiptService,
    public receiptService: SelectReceiptServicec,
    private route: ActivatedRoute
  ) {
  }

  ngOnInit() {
    this.formGroup = this.fb.group({
      type: this.fb.group({
        routs: this.fb.array([]),
      }),
    });
    this.selectReceipt = this.receiptService.getNumberReceipt
    this.subscribeGetConfirmationOrders();
    this.setSelectedWare();
    this.getRouteAnomalies();
  }

  patchRoutes() {
    // const control = <FormArray>this.formGroup.get("type.routs");
    return this.uniqueRoutes.map((x) => this.patchValuesRoutes(x.route, x.seal, x.anomaly));
  }

  patchValuesRoutes(route: string, seal: string, anomaly: string) {
    return this.fb.group(
      {
        routeFormControl: [route],
        sealFormControl: [seal],
        anomalyFormControl: [anomaly ? anomaly : 0],
      },
      {validators: routesValidator}
    );
  }

  setConfirmationsOfProvider(res) {
    this.store.confirmationsOfProvider = res.data;
    this.getUniqueRoutes(this.store.confirmationsOfProvider);
  }

  searchForConfirmationType() {
    switch (this.store.selectedConfirmationType) {
      case ConfirmationType.combinate:
      case ConfirmationType.provider:
        return 'Поиск по наименованию поставщика';
      case ConfirmationType.alcohol:
        return 'Поиск по ТТН';
      case ConfirmationType.confirmation:
        return 'Поиск по номеру Подтверждения Заказа';
      case ConfirmationType.nomenclature:
        return 'Поиск по номенклатуре либо ШК паллет';
      case ConfirmationType.routeList:
        return 'Поиск по ШК Маршрутного листа';
    }
  }

  flowError(error, errorCode?: number) {
    this.rbs.finalScreen();
    this.sms.systemErrorMessage = error.message || error;
    if (errorCode !== 2) {
      this.commonServices.redirectIfNoValue(
        this.store.userTask,
        "./",
        this.route
      );
    }
  }

  getRouteAnomalies() {
    this.rbs.setDownloadScreen();
    this.apiServices
      .getRouteAnomalies(String(this._rest.auth.id))
      .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)))
      .subscribe(
        (res) => {
          this.store.routesAnomalies = res.routes;
          this.store.palletsAnomalies = res.pallets;
          this.rbs.finalScreen();
        },
        (error) => this.flowError(error)
      );
  }

  getUniqueRoutes(data: IConfirmationOrder[]) {
    // перестраиваем форму с МЛ в зависимости от выбранных ПЗ
    const uniqueObj = {};
    const arrRoutes: IRoutesAnomaly[] = [];
    data.forEach((d) => {
      d.rows.forEach((r) => {
        if (r.route && (r.check || r.selected) && !uniqueObj[r.route]) {
          uniqueObj[r.route] = true;
          arrRoutes.push({route: r.route, anomaly: r.anomaly, seal: r.seal});
        }
      });
    });
    this.uniqueRoutes = arrRoutes;

    this.formGroup = this.fb.group({
      type: this.fb.group({
        routs: this.fb.array(this.patchRoutes()),
      }),
    });

  }

  subscribeGetConfirmationOrders() {
    this.rbs.setDownloadScreen();
    if (
      !this.store.confirmationsOfProvider ||
      !this.store.confirmationsOfProvider.length ||
      this.store.startReceipt
    ) {
      this.getConfirmationOrders().subscribe(
        (res) => {
          this.setConfirmationsOfProvider(res);
          this.setSelectedWare();
          this.sortConfirmation();
          this.rbs.finalScreen();
        },
        (error) => this.flowError(error)
      );
    } else {
      this.getUniqueRoutes(this.store.confirmationsOfProvider);
      this.sortConfirmation();
      this.rbs.finalScreen();
    }
  }

  getConfirmationOrders() {
    return this.apiServices
      .getConfirmationOrderOfTask(
        String(this._rest.auth.id),
        this.store.userTask ? this.store.userTask.guid : ""
      )
      .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)));
  }

  selectOrederConfirmation(
    guid: string,
    confirmationsOfProvider: IConfirmationOrder
  ) {
    const ware = confirmationsOfProvider.rows.find(
      (item) => item.guid === guid
    );
    if (this.selectedConfirmation[guid]) {
      ware.check = false;
      this.selectedConfirmation[guid] = false;
    } else {
      this.selectedConfirmation[guid] = true;
      ware.check = true;
    }

    this.getUniqueRoutes(this.store.confirmationsOfProvider);
  }

  createConfirmationsSet() {
    return Object.keys(this.selectedConfirmation)
      .map((guid: string) => {
        if (this.selectedConfirmation[guid]) {
          return {guid: guid, type: "orderConfirm"};
        }
      })
      .filter((item) => item);
  }

  isCheckTrustPalletsForAll() {
    const confirmationsSet = this.createConfirmationsSet();

    if (confirmationsSet.length) {
      return confirmationsSet.every((confirmation) => {
        return this.store.confirmationsOfProvider
          .map((item) => {
            const row = item.rows.find((rco) => rco.guid === confirmation.guid);
            if (row) {
              return row.trustType === "TRUSTPALLET";
            } else {
              return false;
            }
          })
          .every((item) => item);
      });
    }
    return false;
  }

  setSelectedWare() {
    this.store.confirmationsOfProvider.map((item) => {
      item.rows.forEach((confirmation) => {
        this.selectedConfirmation[confirmation.guid] =
          confirmation.selected || confirmation.check;
      });
    });
  }

  isAllButtonSelected = (confirmationsOfProvider: IConfirmationOrder) => {
    return confirmationsOfProvider.rows.every(
      (item) => item.check || item.selected
    );
  };

  isSomeButtonSelected = (confirmationsOfProvider: IConfirmationOrder) => {
    const selectedWare = this.isAllButtonSelected(confirmationsOfProvider);
    return (
      confirmationsOfProvider.rows.some(
        (item) => item.check || item.selected
      ) && !selectedWare
    );
  };

  redirectNext() {
    if (this.isCheckTrustPalletsForAll()) {
      this.commonServices.redirect("order-confirmation-pallets", this.route);
    } else {
      this.commonServices.redirect("main-receipt-wares", this.route);
    }
  }

  startReceiptSuccess() {
    this.rbs.finalScreen();
    // если есть данные по пломбам МЛ, отправим запрос на сохранение
    if (this.formGroup.value.type.routs.length) {
      this.routeSheetAnomaliesAdd();
    } else {
      this.redirectNext()
    }
  }

  routeSheetAnomaliesAdd() {
    this.apiServices
      .routeSheetAnomaliesAdd(
        String(this._rest.auth.id),
        this.store.userTask.guid,
        this.formGroup.value.type.routs.map(
          (v) =>
            ({
              anomaly: v.anomalyFormControl ? v.anomalyFormControl : '',
              route: v.routeFormControl,
              seal: v.sealFormControl,
            } as IRouteAnomaly)
        )
      )
      .pipe(
        filter((res) => this.commonServices.isReturnGeneralError(res))
      )
      .subscribe(
        () => this.redirectNext(),
        (err) => this.flowError(err)
      );
  }

  setUserTask(res: IHttpStartUserTaskResponse) {
    this.store.userTask = {
      guid: res.task,
      status: "PERFORMED",
      name: res.data[0].name,
      num: "",
      date: res.data[0].rows[0].dateReceipt,
      trust: res.data[0].trust,
      printAct: res.data[0].printAct,
    };
  }

  startTask() {
    this.apiServices
      .startTask(
        String(this._rest.auth.id),
        "",
        this.createConfirmationsSet(),
        this.store.selectedConfirmationType === 'NAME_TODAY',
        this.palletsStore.selectedPallets
      )
      .pipe(
        filter((res) => this.commonServices.isReturnGeneralError(res)),
        tap((res) => this.setUserTask(res))
      )
      .subscribe(
        () => this.startReceiptSuccess(),
        (res) => this.flowError(res)
      );
  }

  attachDocsToTask() {
    this.apiServices
      .attachDocsToTask(
        String(this._rest.auth.id),
        this.store.userTask.guid,
        this.createConfirmationsSet(),
        this.palletsStore.selectedPallets
      )
      .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)))
      .subscribe(
        () => this.startReceiptSuccess(),
        (err) => this.flowError(err)
      );
  }

  isSameProvider(res) {
    if (!(res.data[0].guid === this.store.confirmationsOfProvider[0].guid)) {
      throw new Error("Неверный поставщик");
    }
    return true;
  }

  startReceipt() {
    this.rbs.setDownloadScreen();
    if (!this.formGroup.valid) {
      this.sms.systemErrorMessage = "Заполните данные по пломбам МЛ";
      this.rbs.finalScreen();
      return false;
    }
    if (!this.store.userTask) {
      this.startTask();
    } else {
      this.attachDocsToTask();
    }
  }

  setCheckForConfirmationsOfProvider(res) {
    this.store.confirmationsOfProvider = this.store.confirmationsOfProvider.map(
      (confirmationOrder: IConfirmationOrder) => {
        confirmationOrder.rows.map((row) => {
          res.data[0].rows
            .filter((r) => r.check === true)
            .map((item) => {
              if (item.guid === row.guid) {
                row.check = true;
              }
            });
        });

        return confirmationOrder;
      }
    );
  }

  countSelectedConf() {
    const values = Object.values(this.selectedConfirmation);
    let count = 0;
    values.forEach((item) => {
      if (item) count += 1;
    });
    return count;
  }

  checkCodeError(res: IHttpConfirmationOrderList) {
    if (res.error) {
      this.codeError = res.errorCode
      throw new Error(res.mes);
    }
    return true
  }

  // Для поля ввода
  scan(scanned: { value: string }) {
    this.rbs.setDownloadScreen();
    this.apiServices
      .getConfirmationOrder(
        String(this._rest.auth.id),
        scanned.value,
        this.store.selectedConfirmationType
      )
      .pipe(
        filter((res: IHttpConfirmationOrderList) => this.checkCodeError(res)),
        filter((res: IHttpConfirmationOrderList) => this.commonServices.isReturnGeneralError(res)),
        filter((res: IHttpConfirmationOrderList) => this.isSameProvider(res)),
        tap((res: IHttpConfirmationOrderList) => {
          if (this.palletsStore.checkDuplCodeTTH(scanned.value)) {
            this.palletsStore.setCountCheck = this.palletsStore.checkCount(res)
          }
        }),
        tap(() => {
          if (this.store.selectedConfirmationType === ConfirmationType.nomenclature) this.palletsStore.addPallet(scanned.value)
        })
      )
      .subscribe(
        (res) => {
          const beforeAmount = this.countSelectedConf();

          this.setCheckForConfirmationsOfProvider(res);

          this.setSelectedWare();
          this.rbs.finalScreen();
          this.sms.systemSuccessMessage = `Было выбрано  ${
            this.countSelectedConf() - beforeAmount
          } ПЗ`;

          this.sortConfirmation()
        },
        (error) => this.flowError(error, this.codeError)
      );
  }

  onScan(value) {
    this.scan({value});
  }

  sortConfirmation() {
    this.store.confirmationsOfProvider.map((item) => {
      item.rows.sort((firstWare, secondWare) => {
        const checkFirstWare = firstWare.check || firstWare.selected;
        const checkSecondWare = secondWare.check || secondWare.selected;

        if (checkFirstWare > checkSecondWare) return -1;
        if (checkFirstWare < checkSecondWare) return 1;
        return 0;
      });
    });
  }

  redirectBack() {
    this.store.confirmationsOfProvider = null;
    this.commonServices.redirect("choice-order-confirmation", this.route);
  }

  redirectNextForCrossDock() {
    this.rbs.setDownloadScreen();
    if (!this.store.userTask) {
      this.apiServices
        .startTask(
          String(this._rest.auth.id),
          "",
          this.createConfirmationsSet(),
          this.store.selectedConfirmationType === 'NAME_TODAY',
          this.palletsStore.selectedPallets,
          true
        )
        .pipe(
          filter((res) => this.commonServices.isReturnGeneralError(res)),
          tap((res) => this.setUserTask(res)),
          finalize(() => {
            this.rbs.finalScreen();
          })
        )
        .subscribe((res) => {
            this.routeSheetAnomaliesAdd()
            this.commonServices.redirect("order-confirmation-pallets", this.route);
            return
          }
        )
    } else {
      this.routeSheetAnomaliesAdd()
      this.commonServices.redirect("order-confirmation-pallets", this.route);
    }
  }

  selectEverything(confirmationsOfProvider: IConfirmationOrder) {
    const selectedWare = this.isAllButtonSelected(confirmationsOfProvider);
    confirmationsOfProvider.rows.forEach((confirmation) => {
      if (!selectedWare) {
        confirmation.check = true;
        this.selectedConfirmation[confirmation.guid] = true;
      } else {
        confirmation.check = false;
        this.selectedConfirmation[confirmation.guid] = false;
      }
    });

    this.getUniqueRoutes(this.store.confirmationsOfProvider);
  }

  crossdockChanged(event: any) {
    this.crossdock = event.checked;
  }

  changeWay() {
    if (this.crossdock) {
      this.redirectNextForCrossDock()
    } else {
      this.startReceipt()
    }
  }
}
