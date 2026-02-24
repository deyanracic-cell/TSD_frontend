import {Component, OnInit, ViewChild} from '@angular/core';
import {Router, ActivatedRoute} from '@angular/router';

import {BarcodeService} from '../../../shared/services/barcode.service';
import {CalculatorForPieceComponent} from '../../../shared/components/calculator/modal/for-piece/calculator.component';
import {CalculatorForWeightComponent} from '../../../shared/components/calculator/modal/for-weight/calculator.component';
import {NewBarcodeTypes} from '../../../../models/barcode-types.model';
import {RequestBlockScreenComponent} from '../../../shared/components/request-block-screen/request-block-screen.component';
import {LaborerService} from '../../services/laborer.service';
import {SystemMessageService} from '../../../shared/services/system-message.service';
import {CalculatorForBoxComponent} from '../../../shared/components/calculator/modal/for-box/calculator.component';
import {CalculatorForBoxWeightComponent} from '../../../shared/components/calculator/modal/for-box-weight/calculator.component';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';
import {FilterScanedListWaresService} from "../../../shared/services/filter-scanned-list-wares.service";

@Component({
  selector: 'app-laborer-scanner',
  templateUrl: './scanner.component.html'
})
/**
 * Класс обеспечивает компонент методами сканирования и ввода
 * информации по товарам в модальных окнах (весовой и штучный).
 */
export class LaborerScannerComponent implements OnInit {

  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  wares: any;
  amountFromDocument: number;
  amountFromCalc: number;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private barcodeService: BarcodeService,
    public laborerService: LaborerService,
    private sysMsgService: SystemMessageService,
    private filterListWares: FilterScanedListWaresService,
  ) {
  }

  public ngOnInit(): void {
    this.sysMsgService.clearMessages();

    this.wares = {
      name: ''
    };
    this.amountFromDocument = 0;
    this.amountFromCalc = 0;

    if (this.laborerService.waresList.length === 0) {
      this.getList();
    }
  }

  private getList(): void {
    this.rbs.setDownloadScreen();

    this.laborerService
      .getDocument()
      .subscribe(
        (res: any) => this.handleGetListAnswer(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleGetListAnswer(ans: Object): void {
    if (!this.sysMsgService.isError(ans)) {
      this.laborerService.waresList = ans['rows'];
      if (this.laborerService.waresList.length !== 0 && this.filterListWares.waresCodesList.length === 0) {
        this.laborerService.waresList.forEach(data => {
          this.filterListWares.addCodeToList(data['wares'].code)
        })
      }
      this.sysMsgService.clearMessages();
      this.rbs.finalScreen();
    }
  }

  private handleError(msg: string): void {
    this.sysMsgService.systemErrorMessage = msg;
    this.rbs.finalScreen();
  }

  public changeOn(event: any): void {
    this.sysMsgService.clearMessages();
    this.rbs.setDownloadScreen();

    this.barcodeService
      .identifyBarcode(event.value)
      .subscribe(
        (res: any) => this.handleResponseFromServer(res),
        (err: any) => this.handleError(err)
      );
  }

  onScan(value) {
    this.changeOn({value})
  }

  private handleResponseFromServer(ans: Object): void {
    if (!this.sysMsgService.isError(ans)) {
      this.sysMsgService.clearMessages();
      if (ans['barcodetype'] === NewBarcodeTypes.wares) {
        this.wares = ans['data'];
        this.wares['barcode'] = ans['barcode'];

        if (this.laborerService.typecode === 'localsale') {
          if (ans['data']['weightbarcode'] === true) {
            this.addLineInDocument(ans['barcode'], ans['data']['quantity'])
          } else {
            this.addLineInDocument(ans['barcode'], 1);
          }
        } else if (this.laborerService.streamSlideToggle === true) {
          if (ans['data']['weightbarcode'] === true) {
            this.amountFromDocument = this.getAmount(this.wares['code'])
            this.amountFromCalc = ans['data']['quantity'];
            this.addLineInDocument(ans['data']['code'], this.amountFromDocument + this.amountFromCalc);
          } else {
            this.amountFromDocument = this.getAmount(this.wares['code'])
            this.amountFromCalc = 1;
            this.addLineInDocument(ans['barcode'], this.amountFromDocument + 1);
          }
        } else {
          // вызов калькулятора для не поточного сканирования
          this.invokeCalculator(this.wares);
          this.rbs.finalScreen();
        }
      } else {
        this.handleError('Неверный тип штрихкода');
      }
    } else {
      this.rbs.finalScreen();
    }
  }

  private getAmount(barcode: string): number {
    for (const item of this.laborerService.waresList) {
      if (barcode === item['wares']['code']) {
        return item['quantity'];
      }
    }

    return 0;
  }

  private addLineInDocument(barcode: string, amount: number): void {
    this.laborerService
      .addOrChangeDocumentLine(barcode, amount)
      .subscribe(
        (res: any) => this.handleAddLineInDocumentAnswer(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleAddLineInDocumentAnswer(ans: Object): void {
    if (!this.sysMsgService.isError(ans)) {
      this.sysMsgService.systemSuccessMessage = 'Товар был успешно добавлен';
      this.filterListWares.addCodeToList(this.wares['code'])
      this.getList();
    } else {
      this.handleError(ans['mes']);
      this.amountFromCalc = null;
      this.amountFromDocument = null;
    }
  }

  private invokeCalculator(wares: Object): void {
    this.commonCalc.showModal(wares as any, this.getAmount(wares['code']))
  }

  /**
   * Метод обрабатывает значения, введенные с калькулятора.
   */
  public changeOnCalc(event: Object): void {
    if (event['value'] > 0) {
      this.sysMsgService.clearMessages();
      this.rbs.setDownloadScreen();

      this.amountFromDocument = this.getAmount(this.wares['code']);
      this.amountFromCalc = event['value'] - this.amountFromDocument;

      const commonAmount: number = this.amountFromCalc + this.amountFromDocument;

      // this.addLineInDocument(this.wares.barcode.toString(), this.amountFromCalc);
      this.addLineInDocument(this.wares.barcode.toString(), commonAmount);
      // this.addLineInDocument(this.wares.barcode.toString(), event['value']);
    }
  }

  goToList(): void {
    this.router.navigate(['list'], {relativeTo: this.route.parent});
  }
}
