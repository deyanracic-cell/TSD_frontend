import { Component, OnInit, ViewChild, Inject } from '@angular/core';
import { ProductionService } from '../../services/production.service';
import { Router, ActivatedRoute } from '@angular/router';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';
import {DOCUMENT} from "@angular/common";
import { WindowConfirmComponent } from '../../../shared/components/window-confirm/window-confirm.component';
import {filter} from "rxjs/operators";
import { MatDialog } from "@angular/material/dialog";

@Component({
  selector: 'app-scanner',
  templateUrl: './scanner.component.html',
  styleUrls: ['./scanner.component.css']
})
export class ScannerComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;

  @ViewChild(AreYouSureComponent)
  ays: AreYouSureComponent;
  waresList: Array<Object>;
  document: Object;
  streamSlideToggle: boolean;
  currentWare: Object;
  currentBarcode: any;
  currentQuantity: any;
  flag_num: boolean;
  flag_remove_ware: boolean;
  ware_quantity: any;
  flowMode: boolean;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private systemMessageService: SystemMessageService,
    private barcodeService: BarcodeService,
    public productionService: ProductionService,
    private dialog: MatDialog,
    @Inject(DOCUMENT)
    private doc: Document

  ) {
    if (!this.productionService.activeDocument) {
      if (this.doc.location.href.search("productionmercury") !== -1) {
        this.router.navigate(['productionmercury'], { relativeTo: this.route.root });
      } else {
        this.router.navigate(['production'], { relativeTo: this.route.root });
      }
    }
  }

  ngOnInit() {
    this.streamSlideToggle = false;
    this.systemMessageService.clearMessages();
    this.getWaresList();
    this.flag_num = true;
  }

  private getWaresList(): void {
    if (this.waresList === undefined || this.flag_remove_ware === true) {
      this.waresList = [];
    }
    this.flag_remove_ware = false;
    this.rbs.setDownloadScreen();
    this.productionService.getDocument().subscribe(
      (res: any) => this.handleGetDocument(res),
      (err: any) => this.handleError(err)
    );
  }

  private handleGetDocument(ans: any): void {
    if (!ans.error) {
      if (this.productionService.internalOrder) {
        this.waresList = this.productionService.internalOrder['wares'].map(function (el, i, arr) {
          el.quantity = 0;
          return el;
        });
      }
      for (const item of ans.rows) {
        const wareIndex = this.waresList.findIndex(function (el, i, arr) {
          return item['wares'].code === el['wares'].code;
        });
        if (wareIndex >= 0) {
          this.waresList[wareIndex]['quantity'] = item.quantity;
        } else {
          item.count = 0;
          this.waresList.push(item);
        }
      }
      this.rbs.finalScreen();
    } else {
      this.handleError(ans.mes);
    }
  }

  onScan(value) {
    this.changeOn({value});
  }

  changeOn(event: any): void {
    this.systemMessageService.clearMessages()
    this.getWaresList();
    this.rbs.setDownloadScreen();
    this.barcodeService.identifyBarcode(event.value).subscribe(
      (res: any) => this.handleIdentifyBarcode(res),
      (err: any) => this.handleError(err)
    );
  }

  private handleIdentifyBarcode(ans: any): void {
    if (!this.systemMessageService.isError(ans)) {
      if (ans['barcodetype'] === NewBarcodeTypes.wares) {
        if (ans['data']['waresClass'] === 'Продукция' || ans['data']['waresClass'] === 'Полуфабрикат') {
          this.currentWare = ans;
          this.currentWare['internalOrderWare'] = this.getWareBy();
          if (this.currentWare['internalOrderWare'] || !this.productionService.internalOrder) {
            if (this.streamSlideToggle) {
              this.flowMode = true;
              this.addSingleWare(ans);
            } else {
              if (!this.currentWare['data']['variableWeight']) {
                this.invokeCalculator(ans['data']);
                this.rbs.finalScreen();
              } else {
                this.handleError('Для товара с признаком переменного веса возможно только поточное сканирование!');
              }
            }
          } else {
            this.handleError('Данного товара нет в списке внутреннего заказа');
          }
        } else {
          this.handleError('Этот товар не является "Продукцией" или "Полуфабрикатом"');
        }
      } else {
        this.handleError('Неверный тип штрихкода');
      }
    } else {
      this.rbs.finalScreen();
    }
  }

  private addSingleWare(data: any): void {
    const ware = data;
    let quantity = data['data']['weightbarcode'] ? data['data']['quantity'] : (data['data']['unit'].name !== 'л.' && data['data']['unit'].name !== 'шт' ? data['data']['unit'].ratio : 1);
    if (ware && ware['quantity'] > 0) {
      quantity = ware['quantity'];
    }
    this.addLineInDocument(data['barcode'], quantity);
  }

  private addLineInDocument(barcode: string, quantity: number): void {
    const ware = this.currentWare['internalOrderWare'];
    if (ware && ware['count'] > 0 && ware['count'] < quantity) {
      this.handleError('Слишком много товара');
    } else {
      this.rbs.setDownloadScreen();
      this.currentBarcode = barcode;
      this.currentQuantity = quantity;
      if (Number(quantity) > 60 && this.streamSlideToggle === false) {
        this.warningLimit(quantity);
        this.rbs.finalScreen();
      } else {
        this.productionService.addOrChangeDocumentLine(barcode, quantity, this.flowMode).subscribe(
          (res: any) => this.handleAddLineInDocumentAnswer(res),
          (err: any) => this.handleError(err)
        );
      }
    }
  }

  private addDocLineForWarning(barcode: string, quantity: number): void {
    this.productionService.addOrChangeDocumentLine(barcode, quantity, this.flowMode).subscribe(
      (res: any) => this.handleAddLineInDocumentAnswer(res),
      (err: any) => this.handleError(err)
    );
  }

  warningLimit(quantity: any): void {
    const dialogRef = this.dialog.open(WindowConfirmComponent, {
      data: {
        message: 'Будет превышен лимит в ' + '60' + ' кг. Продолжить сканирование?',
        submit: 'ОК',
        cancel: 'Отмена'
      }
    })
    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res)
      )
      .subscribe(() => {
        this.addDocLineForWarning(this.currentBarcode, this.currentQuantity);
      })
  }

  private getWareBy(param = this.currentWare['data']['code'], by = 'code'): any {
    for (var index in this.waresList) {
      var data = this.waresList[index];
      for (var name in data) {
        if (name === 'wares') {
          for (var data_ware in data[name]) {
            if (data_ware === by && data[name][data_ware] === param) {
              return this.waresList[index];
            }
          }
        }
      }
    }
  }

  private invokeCalculator(wares: any): void {
    const ware = this.currentWare['data'];
    const internalOrderWare = this.currentWare['internalOrderWare'];
    const quantity = internalOrderWare ? (internalOrderWare.quantity || 0) : (ware ? ware['quantity'] : 0);
    if (ware['unit'].name !== 'л.' && ware['unit'].name !== 'шт') {
      this.ware_quantity = internalOrderWare ? internalOrderWare.quantity : 0;
    } else {
      this.ware_quantity = internalOrderWare ? (internalOrderWare.quantity || 0) : (ware ? ware['quantity'] : 0);
    }
    this.flag_num = internalOrderWare !== undefined;
    this.commonCalc.showModal(ware, this.ware_quantity, true,  this.flag_num);
  }

  changeOnCalc(event: Object): void {
    if (event['value'] > 0) {
      this.systemMessageService.clearMessages();
      this.flowMode = false;
      this.addLineInDocument(this.currentWare['barcode'], event['value']);
    }
  }

  private handleAddLineInDocumentAnswer(ans: any): void {
    if (!this.systemMessageService.isError(ans)) {
      this.systemMessageService.systemSuccessMessage = 'Товар был успешно добавлен';
      this.getWaresList();
    } else {
      this.handleError(ans['mes']);
    }
  }

  tryToRemoveWaresFromDocument(ware: any): void {
    this.flag_remove_ware = true;
    this.systemMessageService.clearMessages();
    this.ays.open(
      '',
      'Вы уверены, что хотите удалить данную позицию из списка?',
      ware['wares']['name'],
      'removeFromTask',
      ware );
  }

  tryToCompleteTask() {
    this.systemMessageService.clearMessages();
    this.ays.open('', 'Вы уверены, что хотите завершить задание?', '', 'completeTask');
  }

  handleAreYouSude (event: any): void {
    if (event['value'] === true) {
      if (event['modificator'] === 'removeFromTask') {
        this.removeLineFromDocument(event['item']);
      } else if (event['modificator'] === 'completeTask') {
        this.completeTask();
      }
    }
  }

  private removeLineFromDocument(item: any): void {
    this.rbs.setDownloadScreen();
    this.productionService.removeDocumentLine(item['wares']['barcode']).subscribe(
      (res: any) => this.handleRemoveLineFromDocument(res, item),
      (err: any) => this.handleError(err)
    );
  }

  private handleRemoveLineFromDocument(ans: any, item: any): void {
    if (!ans.error) {
      this.systemMessageService.systemSuccessMessage = 'Позиция ' + item['wares']['name'] + ' была удалена из списка';
      this.getWaresList();
    } else {
      this.handleError(ans.mes);
    }
  }

  private completeTask(): void {
    this.rbs.setDownloadScreen();
    this.productionService.changeDocumentStatus().subscribe(
      (res: any) => this.handleCompleteTask(res),
      (err: any) => this.handleError(err)
    );
  }

  private handleCompleteTask(ans: any): void {
    if (!ans.error) {
      this.systemMessageService.clearMessages();
      this.productionService.clearServiceStorage();
      this.rbs.finalScreen();
      this.router.navigate(['menu'], {relativeTo: this.route.root});
    } else {
      this.handleError(ans.mes);
    }
  }

  private handleError(err: any): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
    if (err.indexOf('Выполнено') !== -1) {
      this.router.navigate(['menu'], {relativeTo: this.route.root});
    }
  }

}
