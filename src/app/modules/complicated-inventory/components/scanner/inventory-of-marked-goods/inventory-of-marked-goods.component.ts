import { Component, OnInit, ViewChild, ViewEncapsulation } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";

import { finalize, tap } from "rxjs/operators";
import { MatDialog } from "@angular/material";
import { Wares } from "app/modules/complicated-inventory/classes/wares";
import { ComplicatedInventoryService } from "app/modules/complicated-inventory/services/complicated-inventory.service";
import { AreYouSureComponent } from "app/modules/shared/components/are-you-sure/are-you-sure.component";
import { RequestBlockScreenComponent } from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import { BarcodeService } from "app/modules/shared/services/barcode.service";
import { DocumentsService } from "app/modules/shared/services/documents.service";
import { SystemMessageService } from "app/modules/shared/services/system-message.service";
import { TaskService } from "app/modules/shared/services/task.service";
import { WeightModalComponent } from "./weight-modal/weight-modal.component";

@Component({
  selector: "app-scanner-inventory-of-marked-goods",
  templateUrl: "./inventory-of-marked-goods.component.html",
  styleUrls: ["../scanner.component.css"],
  encapsulation: ViewEncapsulation.None,
})
export class ScannerInventoryOfMarkedGoodsComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(AreYouSureComponent)
  aus: AreYouSureComponent;

  public markedWares: Object;
  public load: boolean;

  constructor(
    private barcodeService: BarcodeService,
    private msgService: SystemMessageService,
    public localService: ComplicatedInventoryService,
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.rbs.setDownloadScreen();
    if (
      this.localService.taskPalletActive &&
      this.localService.site &&
      this.localService.waresList
    ) {
      this.markedWares = {};
      this.rbs.finalScreen();
    } else {
      this.router.navigate(["load-tasks"], { relativeTo: this.route.parent });
    }
  }

  handleFind(event: Object): void {
    this.rbs.setDownloadScreen();
    this.msgService.clearMessages();
    this.identifyBarcode(event);
  }

  onScan(value) {
    this.handleFind({ value });
  }

  private identifyBarcode(event) {
    this.rbs.setDownloadScreen();
    this.barcodeService
      .identifyBarcode(event["value"])
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.handleFindGoodAnswer(res);
          } else {
            this.finish(res.mes);
          }
        },
        (err: any) => this.finish(err)
      );
  }

  private handleFindGoodAnswer(res) {
    switch (res["barcodetype"]) {
      case "WARES":
        this.handleWaresTypeIsScanned(res);
        return;
      case "CONTROLMARK":
        if (this.markedWares["code"]) {
          if (this.markedWares["weightbarcode"]) {
            this.markedWares["marks"] = res["barcode"];
            this.openWeightDialog();
          } else if (!this.markedWares["saleWithoutMark"]) {
            this.handleMarkIsScanned(res);
          } else {
            this.finish("Введите вес");
          }
        } else {
          this.finish("Сначала отсканируйте ШК товара");
        }
        return;
      default:
        this.finish("Отсканирован не верный тип ШК");
    }
  }

  private handleWaresTypeIsScanned(res) {
    
        // инвентаризация маркированного товара, при сканировании товара,  ждет марку
        if (res["data"]["markedWare"]) {
          this.getWaresList();
          this.markedWares = res["data"];
          this.markedWares["barcode"] = this.markedWares["code"];
          this.success(
            res["data"]["name"] + " успешно отсканирован, сканируйте марку"
          );
        } else {
          this.finish("Необходимо отсканировать ШК товара");
        }
  }

  private handleMarkIsScanned(res) {
    this.markedWares["marks"] = res["barcode"];
    this.markedWares["amount"] =
      this.calculateScannedWaresAmount(res["data"]["code"]) +
      res["data"]["unit"]["ratio"];
    this.sendWaresToServer(this.markedWares);
  }

  private calculateScannedWaresAmount(code, index = "amount"): number {
    let amount = 0;
    this.localService.waresList.forEach((x) => {
      if (x["code"] === code) {
        amount = x[index];
      }
    });
    return amount;
  }


  private finish(mes = "") {
    if (mes) {
      this.msgService.systemErrorMessage = mes;
    }
    this.clearMarks();
    this.rbs.finalScreen();
  }

  private clearMarks() {
    this.markedWares["marks"] = "";
    this.markedWares["code"] = "";
  }

  private success(mes = "") {
    if (mes) {
      this.msgService.systemSuccessMessage = mes;
    }
    this.rbs.finalScreen();
  }


  private sendWaresToServer(wares): void {
    this.rbs.setDownloadScreen();
    this.localService.changeDocData(wares).subscribe(
      (res: any) => this.handleGoodAnswerSendWaresToServer(res),
      (err: any) => this.finish(err)
    );
  }

  private handleGoodAnswerSendWaresToServer(ans: Object): void {
    this.rbs.finalScreen();
    if (!this.msgService.isError(ans)) {
      this.markedWares["marks"] = "";
      this.getWaresList();
    } else {
      this.finish(ans["mes"]);
    }
  }

  private getWaresList(): void {
    this.rbs.setDownloadScreen();
    this.localService
      .getDocData()
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        (res: any) => this.handleGetWaresListGoodAnswer(res),
        (err: any) => this.finish(err)
      );
  }

  private handleGetWaresListGoodAnswer(ans: Object): void {
    if (!this.msgService.isError(ans)) {
      let waresAr = [];
      for (const row of ans["rows"]) {
        const waresEl: Wares = new Wares(
          row["wares"]["name"],
          row["quantity"],
          row["wares"]["code"],
          row["unit"],
          null,
          row["wares"]["code"],
          row["visible"],
          row["wares"]["compoundAlcohol"] || false,
          row["quantityControlMarks"] || 0
        );
        waresAr.push(waresEl);
      }
      this.localService.waresList = waresAr;
      if (this.markedWares["code"]) {
        this.markedWares["amount"] = this.calculateScannedWaresAmount(
          this.markedWares["code"]
        );
        this.markedWares["quantityControlMarks"] =
          this.calculateScannedWaresAmount(
            this.markedWares["code"],
            "quantityControlMarks"
          );
        // this.markedWares['code'] = '';
        this.markedWares["counter"] = true;
      }
      this.success();
    } else {
      this.finish(ans["mes"]);
    }
  }

  moveToListView(): void {
    this.router.navigate(["list"], { relativeTo: this.route.parent });
  }

  ngOnDestroy() {
    this.msgService.clearMessages();
  }

  openWeightDialog(): void {
    const dialog = this.dialog.open(WeightModalComponent, {
      data: this.markedWares,
    });
    dialog
      .afterClosed()
      .pipe(
        tap((weight: number) => {
          if (weight) {
            this.markedWares["amount"] =
              this.calculateScannedWaresAmount(this.markedWares["code"]) +
              weight;
            this.sendWaresToServer(this.markedWares);
          }
        })
      )
      .subscribe();
  }
}
