import { ViewChild } from "@angular/core";
import { ComponentFactoryResolver, Injector, Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { PrintPriceTagService } from "app/modules/print-price-tag/services/print-price-tag.service";
import { PrinterModalComponent } from "app/modules/shared/components/printer-modal/printer-modal.component";
import { RequestBlockScreenComponent } from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import { RestService } from "app/modules/shared/services/rest.service";
import { SystemMessageService } from "app/modules/shared/services/system-message.service";
import * as _ from "lodash";
import { of } from "rxjs";
import {catchError, filter, switchMap, take, tap} from "rxjs/operators";
import {
  IHttpGetPallets,
  IPalletOfTask,
  IRouteAnomaliesResponseData,
  IConfirmationOrder,
  IDocsOfConfirmationOrder,
  IHttpConfirmationOrderList,
  IHttpStartUserTaskResponse,
  IHttpStartUserTaskResponseDataRow,
  IRouteAnomaly,
} from "../../models/receipt";
import { ApiReceiptService } from "../../services/api-receipt.service";
import { CalculatorReceiptService } from "../../services/calculator.sevice";
import { CommonReceiptService } from "../../services/common.service";
import { StoreReceiptService } from "../../store/store-receipt.service";
import { AnomaliesModalComponent } from "./anomalies-modal/anomalies-modal.component";
import { AreYouSureComponent } from "app/modules/shared/components/are-you-sure/are-you-sure.component";
import {MainReceiptWaresComponent} from "../main-receipt-wares/main-receipt-wares.component";
import {StorePalletsReceiptService} from "../../store/store-pallets-receipt.service";
import {FormGroup} from "@angular/forms";
import {TransitionModalComponent} from "../common/complete-modal/transition-modal.component";

@Component({
  selector: "choice-order-confirmation",
  templateUrl: "./choice-order-confirmation-pallets.component.html",
  styleUrls: ["./choice-order-confirmation-pallets.component.css"],
})
export class СhoiceOrderConfirmationPalletsСomponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  @ViewChild(AreYouSureComponent)
  ays: AreYouSureComponent;
  palletsAnomaliesChanged: string[] = [];

  countAcceptPallets = 0;
  formGroup: FormGroup;

  countCheck = 0;
  disableButton = false;
  showConfirmationDialog= false;
  crossdock = false;
  isVisible: any;
  attachData: IHttpStartUserTaskResponseDataRow[];
  crossDockBarcodes: string[] = []


  constructor(
    public store: StoreReceiptService,
    public apiServices: ApiReceiptService,
    private dialog: MatDialog,
    public commonServices: CommonReceiptService,
    public palletsStore: StorePalletsReceiptService,
    private _rest: RestService,
    private sms: SystemMessageService,
    public route: ActivatedRoute,
    public calculatorServices: CalculatorReceiptService,
    private printPriceTagService: PrintPriceTagService,
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector

  ) {}

  ngOnInit() {
    this.commonServices.redirectIfNoValue(
      this.store.userTask,
      "start-menu",
      this.route
    );
    this.store.startReceipt = true;
    this.rbs.setDownloadScreen();
    this.getPallets();
  }

  checkForAnomaly (anomalies: string[]) {
    return anomalies.length > 0
  }

  searchAnomaly (anomalie: string[]): boolean {
    return this.store.palletsAnomalies.some((data: IRouteAnomaliesResponseData) => anomalie.includes(data.code));
  }

  scan(scanned: { value: string }) {
    this.rbs.setDownloadScreen();
    this.apiServices
      .addPalletTrust(
        this._rest.auth.id,
        this.store.userTask.guid,
        scanned.value
      )
      .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)))
      .subscribe(
        (res) => {
          this.setPalletsOfTask(res);
          this.showAcceptedNumber(
            this.countAcceptedRecordingOfPallet(scanned.value)
          );
        },
        (err) => this.flowError(err)
      );
  }

  flowError(error) {
    this.rbs.finalScreen();
    this.sms.systemErrorMessage = error.message || error;
  }

  setPalletsOfTask(res: IHttpGetPallets) {
    this.store.palletsOfTask = res;
    this.countAcceptedRecording(this.store.palletsOfTask.data)
    this.countAcceptedPallets()
    this.countConfirmedAllPallets()
    this.rbs.finalScreen();
  }

  countAcceptedRecordingOfPallet(pallet: string) {
    let count = 0;
    this.store.palletsOfTask.data.forEach((item) => {
      if (item.barcode === pallet) count += 1;
    });
    this.countCheck += count;
    return count;
  }

  showAcceptedNumber(palletNumber: number) {
    this.sms.systemSuccessMessage = `Принято записей: ${palletNumber}`;
  }

  redirectToMainReceiptWares(route: any) {
    this.palletsStore.setCountCheck = 0;
    this.palletsStore.resetCodesTTH = [];
    this.commonServices.redirect('main-receipt-wares', route)
  }

  countAcceptedRecording(data: IPalletOfTask[]) {
    let count = 0;
    data &&
    data.forEach((item) => {
      if (item.selected) count += 1;
    });
    this.countAcceptPallets = count
  }

  countAcceptedPallets() {
    const newPlletsOfTaskData = _.uniqWith(
      this.store.palletsOfTask ? this.store.palletsOfTask.data : [],
      (arrVal, othVal) => arrVal.barcode === othVal.barcode
    );
    this.countAcceptedRecording(newPlletsOfTaskData)
  }

  isTrustAndTrustPallets() {
    if (this.store.palletsOfTask) {
      return (
        this.store.palletsOfTask.trustType === "TRUSTPALLET" &&
        (!this.store.palletsOfTask.checkTrustPallets ||
          !this.store.palletsOfTask.trustPallets)
      );
    }
  }

  isTrust() {
    if (this.store.palletsOfTask) {
      return this.store.palletsOfTask.trustType === "TRUSTPALLET";
    }
  }

  getPallets() {
    this.rbs.setDownloadScreen();
    this.apiServices
      .getPallets(
        this._rest.auth.id,
        this.store.userTask ? this.store.userTask.guid : ""
      )
      .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)))
      .subscribe(
        (res) => {
          this.setPalletsOfTask(res);
          if (res.disableRecalculation) {
            this.disableButton = true;
          }
        },
        (err) => this.flowError(err)
      );
  }

  onScan(value) {
    this.changeScanWay({ value });
  }

  isAllButtonSelected = () => {
    if (this.store.palletsOfTask) {
      return this.store.palletsOfTask.data.every((item) => item.selected);
    }
  };

  // Код связанный с выбором принтера повторяеться лучше вынести в отдельный компонент или сервис
  openPrintWindow(res) {
    this.rbs.finalScreen();
    const dialogPrint = this.dialog.open(PrinterModalComponent, {
      minWidth: "50vw",
      data: res.printers,
    });
    return dialogPrint.afterClosed();
  }

  getPrinters() {
    if (this.store.userTask.printAct) {
      return this.printPriceTagService.GetPrinters().pipe(
        switchMap((resTemplates) => this.openPrintWindow(resTemplates)),
        filter((res) => !!res),
        tap((res) => this.store.setPrinterGuidInUserTask(res.guid))
      );
    }
    return of({});
  }

  beforeStartAccept() {
    let anomaliesPhoto: string[] = [];
    this.store.palletsOfTask.data.forEach((element) => {
      if (this.palletsAnomaliesChanged.includes(element.barcode)) {
        console.log(
          this.store.palletsAnomalies.filter(
            (p) => element.anomalies.includes(p.code) && p.requestPhoto
          )
        );
        console.log(
          this.store.palletsAnomalies
            .filter((p) => element.anomalies.includes(p.code) && p.requestPhoto)
            .map((p) => p.name)
        );
        anomaliesPhoto = [
          ...anomaliesPhoto,
          ...this.store.palletsAnomalies
            .filter((p) => element.anomalies.includes(p.code) && p.requestPhoto)
            .map((p) => p.name),
        ];
      }
    });
    const data = Array.from(new Set(anomaliesPhoto));
    if (data.length) {
      this.ays.open(
        "",
        `Сфотографированы аномалии: ${data.join(", ")} ?`,
        "",
        ""
      );
    } else {
      this.startAccept();
    }
  }

  changeOnAreYouSure(event: any): void {
    if (event.value === true) {
      this.startAccept();
    }
  }

  startAccept() {
    this.rbs.setDownloadScreen();
    this.getPrinters()
      .pipe(
        switchMap(() => this.acceptWithoutRecounting()),
        filter((res) => this.commonServices.isReturnGeneralError(res))
      )
      .subscribe(
        () => {
          this.palletsStore.setCountCheck = 0;
          this.palletsStore.resetCodesTTH = [];
          this.commonServices.redirect("finish-receipt", this.route);
          this.rbs.finalScreen();
        },
        (err) => this.flowError(err)
      );
  }

  acceptWithoutRecounting() {
    this.rbs.setDownloadScreen();
    return this.apiServices.changeTaskStatus(
      this._rest.auth.id,
      this.store.userTask.guid,
      "DONE",
      this.store.userTask.printerGuid
    );
  }

  openAnomaliesDialog(palletOfTask: IPalletOfTask): void {
    const dialog = this.dialog.open(AnomaliesModalComponent, {
      data: palletOfTask,
    });
    dialog
      .afterClosed()
      // .filter(ans => !!ans)
      .pipe(
        tap((res: IHttpGetPallets) => {
          // const i = this.store.palletsOfTask.data.findIndex(
          //   (p) => p.guid === palletOfTask.guid
          // );
          // this.store.palletsOfTask.data[i] = res.data[0]
          if (res) {
            this.setPalletsOfTask(res);
            if (!this.palletsAnomaliesChanged.includes(palletOfTask.barcode)) {
              this.palletsAnomaliesChanged.push(palletOfTask.barcode);
            }
          }
        })
      )
      .subscribe();
  }

  public checkboxAnomalyChanged(palletOfTask: IPalletOfTask) {
    this.openAnomaliesDialog(palletOfTask);
  }

  callCancelTask() {
    const componentFactory = this.componentFactoryResolver.resolveComponentFactory(MainReceiptWaresComponent);
    const componentRef = componentFactory.create(this.injector);
    componentRef.instance.cancelTask()
  }

  hasRequiredData(): boolean {
    return !!(
      this.store &&
      this.store.palletsOfTask &&
      this.store.palletsOfTask.data &&
      this.store.confirmationsOfProvider &&
      this.store.confirmationsOfProvider[0] &&
      this.store.confirmationsOfProvider[0].rows
    );
  }

  countConfirmedAllPallets(): void {
    if (!this.hasRequiredData()) return;

    const allPalletNumbers = this.store.palletsOfTask.data.map(element => element.number);
    this.countCheck = this.store.confirmationsOfProvider[0].rows
      .filter(row => allPalletNumbers.includes(row.name) && row.check === true)
      .length;
  }

  redirectBack() {
    this.commonServices.redirect("order-confirmation-list", this.route);
    this.store.dateOfWare = null;
  }

  closeConfirmationDialog(response: boolean) {
    if (response) {
      this.beforeStartAccept()
    } else {
      this.isVisible = false;
    }
  }

  openCrossDockDialog(): void {
    this.crossdock = true
  }

  searchAndAttachDocuments(barcode: string): void {
    this.rbs.setDownloadScreen();

    // 1. GET запрос для поиска подтвержденных заказов
    this.apiServices.getConfirmationOrder(
      this._rest.auth.id,
      barcode,
      'BARCODE'
    ).pipe(
      filter((res: IHttpConfirmationOrderList) => this.commonServices.isReturnGeneralError(res)),
      switchMap((confirmationResponse: IHttpConfirmationOrderList) => {
        if (!confirmationResponse.data || confirmationResponse.data.length === 0) {
          this.sms.systemInfoMessage = 'Подтвержденные заказы не найдены';
          return of(null);
        }

        // 1. Собираем route из отмеченных записей (check или selected)
        const selectedRoutes = new Set<string>();
        // 2. Собираем номера всех документов с такими же route
        const relatedNumbers = new Set<string>();
        // 3. Собираем GUID исходных отмеченных документов (чтобы исключить их)
        const originalSelectedGuids = new Set<string>();

        // Первый проход - находим отмеченные записи
        confirmationResponse.data.forEach(doc => {
          doc.rows.forEach(row => {
            if (row.check || row.selected) {
              selectedRoutes.add(row.route);
              originalSelectedGuids.add(row.guid);
              if (row.name) {
                relatedNumbers.add(row.name);
              }
            }
          });
        });

        // Второй проход - находим все записи с такими же route
        confirmationResponse.data.forEach(doc => {
          doc.rows.forEach(row => {
            if (selectedRoutes.has(row.route)) {
              if (row.name) {
                relatedNumbers.add(row.name);
              }
            }
          });
        });

        // Подготавливаем документы для прикрепления (все с такими же route)
        const docsToAttach: IDocsOfConfirmationOrder[] = [];
        confirmationResponse.data.forEach(doc => {
          doc.rows.forEach(row => {
            if (selectedRoutes.has(row.route)) {
              docsToAttach.push({
                guid: row.guid,
                type: row.type,
              });
            }
          });
        });

        if (docsToAttach.length === 0) {
          this.sms.systemInfoMessage = 'Нет документов для прикрепления';
          return of(null);
        }

        // Создаем цепочку запросов
        return of(null).pipe(
          // Прикрепляем документы
          switchMap(() => this.apiServices.attachDocsToTask(
            this._rest.auth.id,
            this.store.userTask.guid,
            docsToAttach,
            [],
            true
          )),
          switchMap((attachResult: IHttpStartUserTaskResponse) => {
            if (attachResult.error) {
              throw new Error(attachResult.mes || 'Ошибка прикрепления документов');
            }

            this.sms.systemSuccessMessage = `Документы успешно прикреплены (${docsToAttach.length} шт.)`;

            // Конвертируем данные для store
            const convertedData = attachResult.data.map(item => ({
              ...item,
              rows: item.rows.map(row => ({
                ...row,
                totalSum: row['totalSum'] || '',
                route: row['route'] || '',
                seal: row['seal'] || '',
                anomaly: row['anomaly'] || '',
                production: row['production'] || false,
                warehouse: row['warehouse'] || '',
                selected: row.selected || false,
                trustPallets: row.trustPallets || false,
                checkTrustPallets: row.checkTrustPallets || false,
                trustType: row.trustType || ''
              }))
            })) as unknown as IConfirmationOrder[];

            this.store.confirmationsOfProvider = convertedData;
            this.attachData = attachResult.data[0].rows;
            return this.apiServices.addPalletTrust(
              this._rest.auth.id,
              this.store.userTask.guid,
              barcode
            );
          }),
          // Обработка результата добавления паллеты
          switchMap((trustResult: any) => {
            if (trustResult.error) {
              throw new Error(trustResult.mes || 'Ошибка добавления доверенной паллеты');
            }
            // Подготавливаем данные для отправки аномалий
            const anomaliesToSend: {barcode: string, anomaly: string}[] = [];

            if (trustResult.data && trustResult.data.length > 0) {
              trustResult.data.forEach((item: any) => {
                // Проверяем условия:
                // 1. Штрих-код не равен текущему
                // 2. Номер есть в relatedNumbers
                // 3. Это НЕ оригинальный отмеченный документ
                if (item.barcode !== barcode &&
                  relatedNumbers.has(item.number) &&
                  !originalSelectedGuids.has(item.guid)) {
                  anomaliesToSend.push({
                    barcode: item.barcode,
                    anomaly: '000000005'
                  });
                  this.crossDockBarcodes.push(item.barcode);
                }
              });
              anomaliesToSend.push({barcode: barcode, anomaly: ''});
            }


            if (anomaliesToSend.length > 0) {
              return this.apiServices.addPalletTrustAnomalies(
                this._rest.auth.id,
                this.store.userTask.guid,
                anomaliesToSend
              ).pipe(
                tap((anomalyResult: IHttpGetPallets) => {
                  this.sms.systemSuccessMessage = 'Доверенная паллета и аномалии успешно добавлены';
                  this.setPalletsOfTask(anomalyResult);

                  if (this.attachData && this.attachData.length > 0) {
                    this.routeSheetAnomaliesAdd(this.attachData);
                  }
                }),
                catchError(err => {
                  console.error('Ошибка добавления аномалий:', err);

                  if (this.attachData && this.attachData.length > 0) {
                    this.routeSheetAnomaliesAdd(this.attachData);
                  }

                  return of(trustResult);
                })
              );
            }
            this.sms.systemSuccessMessage = 'Паллета добавлена как доверенная';
            this.setPalletsOfTask(trustResult);
            return of(trustResult);
          }),
          catchError(err => {
            this.sms.systemErrorMessage = err.message;
            return of(null);
          })
        );
      })
    ).subscribe(
      () => {
        this.rbs.finalScreen();
        this.getPallets();
      },
      (err) => {
        this.flowError(err);
      }
    );
  }

  changeScanWay(scanned: { value: string }) {
    if (this.crossdock) {
      this.searchAndAttachDocuments(scanned.value);
    } else {
      this.scan(scanned);
    }
  }

  isInAvaliableBarcodes(barcode: string) {
    return !this.crossDockBarcodes.includes(barcode)
  }

  routeSheetAnomaliesAdd(rows: any) {
    this.apiServices
      .routeSheetAnomaliesAdd(
        String(this._rest.auth.id),
        this.store.userTask.guid,
        rows.map(
          (v) =>
            ({
              anomaly: v.anomalyFormControl ? v.anomalyFormControl : '',
              route: v.route,
              seal: rows[0].seal,
            } as IRouteAnomaly)
        )
      )
      .pipe(
        filter((res) => this.commonServices.isReturnGeneralError(res))
      )
      .subscribe(
      );
  }

  startDialogСancelTask() {
    return this.dialog.open(TransitionModalComponent, {
      data: {
        message: "Просканированы все паллеты?",
        cancel: "Нет",
        submit: "Да",
      },
    })
  }

  opendialog() {
    this.startDialogСancelTask().afterClosed().subscribe((res) => {
      if (res) {
        this.beforeStartAccept()
      }
    })
  }

  isButtonEnabled(): boolean {
    return this.isTrustAndTrustPallets() || this.crossdock;
  }

  choiceAcceptReceipt() {
    if (this.crossdock) {
      this.opendialog()
    } else {
      this.beforeStartAccept()
    }
  }

}

