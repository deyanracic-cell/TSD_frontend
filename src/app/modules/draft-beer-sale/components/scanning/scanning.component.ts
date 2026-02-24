import { Component, OnInit, ViewChild } from "@angular/core";
import { RequestBlockScreenComponent } from "../../../shared/components/request-block-screen/request-block-screen.component";
import { BarcodeService } from "../../../shared/services/barcode.service";
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { ActivatedRoute, Router } from "@angular/router";
import { AreYouSureComponent } from "../../../shared/components/are-you-sure/are-you-sure.component";
import { SetDateSimpleComponent } from "../../../shared/components/set-date-simple/set-date-simple.component";
import { filter, finalize, map, switchMap, tap } from "rxjs/operators";
import { Observable, of } from "rxjs";
import { SvgIconRegistryService } from "angular-svg-icon";
import { RestService } from "../../../shared/services/rest.service";
import { CalcCommonComponent } from "app/modules/shared/components/calculator/calc-common/calc-common.component";
import { QueryProgressBarComponent } from "app/modules/shared/components/query-progress-bar/query-progress-bar.component";
import { waresInfo } from "../../interfaces/ware.interface";
import { apiService } from "../../service/apiTask.service";
import { hmsResponseHandler } from "app/helpers/hmsHandler";

import { CalculatorForPieceComponent } from "../../../shared/components/calculator/modal/for-piece/calculator.component";
import { DraftBeerSaleStore } from "../../service/draft-beer-sale-store.service";
import { BeerItem, OperationsType } from "../../interfaces/document.interface";

@Component({
  selector: "app-scanning-marks",
  templateUrl: "./scanning.component.html",
  styleUrls: ["./scanning.component.css"],
})
export class ScanningBarcodeComponent implements OnInit {
  volums: number[] = [0.5, 1, 1.5];
  selectedVolume: number = 0.5;

  @ViewChild(CalculatorForPieceComponent)
  pieceCalc: CalculatorForPieceComponent;

  @ViewChild(CalcCommonComponent)
  commonCalc;

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  headerMessage: string;
  succesMessage = {
    delWare: "Товар был успешно удалён",
    addWare: "Товар был успешно добавлен",
    editVolume: "Объём успешно измён",
    editAmount: "Количество успешно изменно",
    printMarks: "Этикетки отправлены на печать",
    cancelTask: "Задание отменено",
  };
  waresInfo: waresInfo[] = [];

  time: string;
  saveActiveWare: any;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(AreYouSureComponent)
  areYouSureModalComponent: AreYouSureComponent;

  @ViewChild(SetDateSimpleComponent)
  setDate: SetDateSimpleComponent;

  constructor(
    public apiServiceTask: apiService,
    public store: DraftBeerSaleStore,
    private barcodeService: BarcodeService,
    private systemMessageService: SystemMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private iconReg: SvgIconRegistryService,
    private rest: RestService
  ) {}

  ngOnInit() {
    this.iconReg
      .loadSvg("../../../../../../../assets/img/icons8.svg", "trash-icon")
      .subscribe();
    this.checkActiveTask();
  }

  public printMarks(): void {
    this.apiServiceTask
      .completeTask(this.apiServiceTask.taskInfo.guid, this.rest.auth.id)
      .pipe(
        map(hmsResponseHandler),
        finalize(() => this.handleSucces(this.succesMessage.printMarks))
      )
      .subscribe(
        () => {
          this.router.navigate(["./"], {
            relativeTo: this.route.parent,
          });
        },
        (err) => {
          this.handleError(err.mes);
        }
      );
  }
  public confirmCancelTask(): void {
    this.areYouSureModalComponent.open(
      "Отмена задания",
      "Данное действие приведет к отмене задания. Вы уверены?"
    );
  }

  public back(): void {
    this.router.navigate(["../menu"], { relativeTo: this.route.parent });
  }

  public checkVisibility(): boolean {
    return this.waresInfo && this.waresInfo.length > 0;
  }

  private checkActiveTask(): void {
    if (this.apiServiceTask.taskInfo && this.apiServiceTask.taskInfo.guid) {
      this.getDocument();
    } else {
      this.router.navigate(["./"], { relativeTo: this.route.parent });
    }
  }

  private handleError(err: string): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
  }

  private handleSucces(msg: string): void {
    this.systemMessageService.systemSuccessMessage = msg;
    this.rbs.finalScreen();
  }

  onScan(value): void {
    this.changeOn({ value });
  }

  public delWares(ware: any): void {
    this.rbs.setDownloadScreen();
    this.apiServiceTask
      .delWaresInDoc(this.apiServiceTask.taskInfo.guid, ware["id"])
      .pipe(
        map(hmsResponseHandler),
        map((res) => res.data.wares)
      )
      .subscribe(
        (res) => {
          this.waresInfo = res;
          this.handleSucces(this.succesMessage.delWare);
        },
        (err) => {
          this.handleError(err.message || err || err.mes);
        }
      );
  }

  private getDocument(): void {
    this.rbs.setDownloadScreen();
    this.apiServiceTask
      .getActiveDocument(this.apiServiceTask.taskInfo.guid)
      .pipe(
        map(hmsResponseHandler),
        map((res) => res.data.wares),
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe(
        (res) => (this.waresInfo = res),
        () => {
          this.rbs.finalScreen();
          this.router.navigate(["./"], {
            relativeTo: this.route.parent,
          });
        }
      );
  }

  public confirmationWindow(event: any): void {
    if (event.value) {
      this.cancelTask();
    }
  }

  private cancelTask() {
    this.apiServiceTask
      .cancelTask(this.apiServiceTask.taskInfo.guid, this.rest.auth.id)
      .pipe(
        map(hmsResponseHandler),
        finalize(() => this.handleSucces(this.succesMessage.cancelTask))
      )
      .subscribe(
        () => {
          this.router.navigate(["../menu"], {
            relativeTo: this.route.parent,
          });
        },
        (err) => {
          this.handleError(err.mes);
        }
      );
  }

  private checkRes(res: object): Observable<any> {
    if (Object.keys(res["data"]).length != 0) {
      if (!this.isItBeer(res["data"]["markedProductionType"]["code"])) {
        throw new Error(`Товар '${res["data"]["name"]}' не является пивом.`);
      }
      if (this.previouslyAdded(res["data"]["code"])) {
        throw new Error(
          `Позиция '${res["data"]["name"]}' с объемом ${this.selectedVolume} была добавлена ранее.`
        );
      }
      return of(res);
    } else {
      throw new Error("По данному штрихкоду товар отстутствует");
    }
  }

  private isItBeer(markTypeCode: string) {
    return markTypeCode === "BEER";
  }
  private previouslyAdded(productCode: string) {
    return this.waresInfo.find(
      (element) =>
        element.code == productCode && element.volume == this.selectedVolume
    );
  }

  private setWares(number: string, flagConfir?: boolean) {
    if (flagConfir == undefined) {
      flagConfir = false;
    }
    // this.rbs.setDownloadScreen()
    this.barcodeService
      .identifyBarcode(number)
      .pipe(
        map(hmsResponseHandler),
        switchMap((res) => this.checkRes(res)),
        filter((res: any) => {
          if (res.barcodetype === "WARES") {
            return true;
          }
          this.handleError("Отсканирован неверный тип штрихкода");
        })
      )
      .subscribe(
        (res: any) => {
          this.responseHandler(res, "add");
        },
        (err) => {
          this.handleError(err.message || err || err.mes);
        }
      );
  }

  public changeOn(event: any): void {
    this.setWares(event.value);
  }

  private beerItem(amount: number): BeerItem {
    return {
      taskGuid: this.apiServiceTask.taskInfo.guid,
      code: this.store.scannedWare.code,
      operation: OperationsType.ADD,
      amount: amount,
      barcode: this.store.scannedWare.code,
      volume: this.selectedVolume,
    };
  }

  public changeOnCalc(event: any): void {
    const beer = this.beerItem(event.value);
    this.apiServiceTask
      .addInDocument(this.apiServiceTask.taskInfo.guid, beer)
      .subscribe(
        (res) => (this.waresInfo = res.data.wares),
        (err) => {
          this.handleError(err.message || err || err.mes);
        }
      );
  }

  private responseHandler(response: any, action: string): void {
    this.store.scannedWare = response.data;
    this.pieceCalc.showWindow(response.data.name, 0);
  }
}
