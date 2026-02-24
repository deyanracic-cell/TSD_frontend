import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { PalletInventoryService } from '../../services/pallet-inventory.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { CalculatorForPieceComponent } from '../../../shared/components/calculator/modal/for-piece/calculator.component';
import { CalculatorForWeightComponent } from '../../../shared/components/calculator/modal/for-weight/calculator.component';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { PalletService } from '../../../shared/services/pallet.service';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import { TaskService } from '../../../shared/services/task.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';

@Component({
  selector: 'app-pallet-inventory-scanner',
  templateUrl: './pallet-inventory-scanner.component.html',
  styleUrls: ['./pallet-inventory-scanner.component.css']
})
export class PalletInventoryScannerComponent implements OnInit {

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  // errorMsg: string;

  constructor(
    private barcodeService: BarcodeService,
    private localService: PalletInventoryService,
    private palletService: PalletService,
    private taskService: TaskService,
    private route: ActivatedRoute,
    private router: Router,
    private sysMsgService: SystemMessageService
  ) {}

  ngOnInit() {
    this.initFields();
    this.getPalletForTask();
  }

  private initFields(): void {
    // this.errorMsg = '';
    this.sysMsgService.clearMessages();
    this.localService.trashWaresArray = [];
  }

  private getPalletForTask(): void {
    this.taskService
        .getPalletForTask(this.taskService.taskid)
        .subscribe(
          (res: any) => this.handleGetPalletForTaskAnswer(res),
          (err: any) => this.handleError(err)
        );
  }

  private handleGetPalletForTaskAnswer(ans: Object): void {
    if (ans['error'] === false) {
      if (ans['pallet'] !== '') {
        this.handleInput({value: ans['pallet']});
      }
    } else {
      this.handleError(ans['mes']);
    }
  }

  // Это тоже нужно добавить для работы сканера
  onScan(value) {
    this.handleInput({value});
  }
  // ---------------------------------------


  handleInput(event: any): void {
    this.qpb.showBar();
    this.initFields();

    this.barcodeService
      .identifyBarcode(event.value)
      .subscribe(
        (res: any) => this.handleAnswer(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleError(err: any): void {
    // this.errorMsg = err;
    this.sysMsgService.systemErrorMessage = err;
    this.qpb.hideBar();
  }

  private handleAnswer(ans: Object): void {
    if (ans['error'] === false) {
      if (ans['barcodetype'] === NewBarcodeTypes.pallet) {
        this.handlePalletBarcode(ans);
      } else {
        this.handleError('Отсканирован неверный тип ШК');
        // this.qpb.hideBar();
        // this.errorMsg = 'Отсканирован неверный тип ШК';
      }
    } else {
      // this.qpb.hideBar();
      // this.errorMsg = ans['mes'];
      this.handleError(ans['mes']);
    }
  }

  private handlePalletBarcode(ans: Object): void {
    const pallet: Object = ans['data'];
    pallet['typecode'] = ans['site'].typecode;
    this.localService.pallet = pallet;

    this.setPalletForTask(pallet['barcode']);
  }

  private setPalletForTask(barcode): void {
    this.taskService
        .setPalletForTask(barcode, this.taskService.taskid)
        .subscribe(
          (res: Object) => this.handleSetPalletForTaskAnswer(res, barcode),
          (err: any) => this.handleError(err)
        );
  }

  private handleSetPalletForTaskAnswer(ans: Object, barcode: string): void {
    if (ans['error'] === false) {
      this.getWaresFromPallet(barcode);
    } else {
      // this.errorMsg = ans['mes'];
      // this.qpb.hideBar();
      this.handleError(ans['mes']);
    }
  }

  private getWaresFromPallet(barcode: string): void {
    this.palletService
        .getPalletInfo(barcode)
        .subscribe(
          (res: any) => this.handlePalletInfo(res),
          (err: any) => this.handleError(err)
        );
  }

  private handlePalletInfo(ans: any): void {
    if (ans.error === false) {
      this.localService.createWaresArrayFromPallet(ans.waresSet);
      this.router.navigate(['check'], {relativeTo: this.route.parent});
    } else {
      // this.qpb.hideBar();
      // this.errorMsg = ans.mes;
      this.handleError(ans.mes);
    }
  }

  // private handleSideSaleBarcode(ans: any): void {
  //   this.localService.sideSale = ans.data;

  //   this.getWaresFromSideSale(ans.barcode);
  // }

  private getWaresFromSideSale(barcode: string): void {
    this.palletService
        .getPalletBarcode(barcode)
        .subscribe(
          (res: any) => this.handleGetPalletBarcode(res),
          (err: any) => this.handleError(err)
        );
  }

  private handleGetPalletBarcode(ans: any): void {
    if (ans.error === false) {
      const pallet: Object = {
        barcode: ans.barcode
      };
      this.localService.pallet = pallet;
      this.getWaresFromPallet(ans.barcode);
    } else {
      this.handleError('Не найден ШК виртуальной паллеты места продажи');
    }
  }
}
