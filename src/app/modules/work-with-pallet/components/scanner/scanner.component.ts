import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { PalletService } from '../../../shared/services/pallet.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { WorkWithPalletService } from '../../services/work-with-pallet.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of, throwError } from 'rxjs';

@Component({
  templateUrl: './scanner.component.html'
})
export class WorkWithPalletScanComponent implements OnInit, OnDestroy {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    private _palletService: PalletService,
    private _barcodeService: BarcodeService,
    public localService: WorkWithPalletService,
    private router: Router,
    private route: ActivatedRoute,
    private sysMsgService: SystemMessageService
  ) {}

  private handleError(msg: string): void {
    // this.errorMsg = msg;
    this.sysMsgService.systemErrorMessage = msg;
    this.rbs.finalScreen();
  }

  public ngOnInit(): void {
    // this.errorMsg = '';
    // this.sysMsgService.clearMessages();
    this.localService.isSiteBarcode = false;
  }

  ngOnDestroy(): void {
    this.sysMsgService.clearMessages();
  }

  private clearMsg(): void {
    // this.errorMsg = '';
    this.sysMsgService.clearMessages();
  }

  changeOn(event: any): void {
    this.clearMsg();
    this.rbs.setDownloadScreen();

    this.identifyBarcode(event.value);
  }

  onScan(value) {
    this.changeOn({value})
  }

  private identifyBarcode(barcode: string): void {
    this._barcodeService
      .identifyBarcode(barcode)
      .pipe(
        switchMap(info => {
          if (info['barcodetype'] === NewBarcodeTypes.pallet && info['']) {
            return this.localService.getPalletsDirectionActivated(barcode)
              .pipe(map(activated => {
                if (activated.activated) {
                  throw new Error('Нельзя работать с паллетом направления');
                }
                return info;
              }));
          }
          return of(info);
        }),
        catchError(err => throwError(err.message || err)),
      )
      .subscribe(
        (res: any) => {
          if (res.error === false) {
            this.handleAnswerIdentifyBarcode(res);
          } else {
            this.handleError(res.mes);
          }
        },
        (err: any) => this.handleError(err)
      );
  }

  private handleAnswerIdentifyBarcode(result: any): void {
    if (result.barcodetype === NewBarcodeTypes.pallet) {
      this._palletService.pallet = result;
      this.rbs.finalScreen();
      this.router.navigate(['pallet-scanner'], {relativeTo: this.route.parent});
    } else if (result.barcodetype === NewBarcodeTypes.site) {
      this.getVirtualPalletBarcodeOfSideSale(result.barcode);
    } else if (result.barcodetype === 'NONE') {
      this.handleError(result.mes);
    } else {
      this.handleError('Отсканируйте сначала ШК паллеты');
    }
  }

  private getVirtualPalletBarcodeOfSideSale(barcode: string): void {
    this._palletService
        .getPalletBarcodeOfSideSale(barcode)
        .subscribe(
          (res: any) => this.handleVirtualPalletBarcode(res),
          (err: any) => this.handleError(err)
        );
  }

  private handleVirtualPalletBarcode(ans: any): void {
    if (ans.error === false) {
      this.localService.isSiteBarcode = true;
      this.identifyBarcode(ans.barcode);
    } else {
      this.handleError(ans.mes);
    }
  }
}
