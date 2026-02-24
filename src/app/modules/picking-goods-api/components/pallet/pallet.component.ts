import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { PickingGoodsApiService } from '../../services/picking-goods-api.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { ActivatedRoute, Router } from '@angular/router';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { PauseComponent } from '../modal/pause/pause.component';
import { IdleService } from '../../../shared/services/idle.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';

@Component({
  selector: 'app-pallet',
  templateUrl: './pallet.component.html',
  styleUrls: ['./pallet.component.css']
})
export class PalletComponent implements OnInit, OnDestroy {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(AreYouSureComponent)
  areYouSure: AreYouSureComponent;

  @ViewChild(PauseComponent)
  pause: PauseComponent;

  idle: any;

  constructor(
    public pickingGoodsApiService: PickingGoodsApiService,
    private router: Router,
    private route: ActivatedRoute,
    private barcodeService: BarcodeService,
    private idleService: IdleService,
    private systemMessageService: SystemMessageService,
  ) {  }

  ngOnInit() {
    this.systemMessageService.clearMessages();
    const clearCache: boolean = (this.route.snapshot.paramMap.get('clearCache') === 'true');
    this.nextPallet(clearCache);
  }

  ngOnDestroy() {
    this.idleService.destroy();
    if (this.idle) {
      this.idle.unsubscribe();
    }
  }

  private nextPallet(clearCache = false): void {
    this.rbs.setDownloadScreen();
    if (clearCache) {
      this.pickingGoodsApiService.clearCache().subscribe(
        (res: any) => {
          if (res.error === true) {
            this.systemMessageService.systemErrorMessage = res.message;
          }
          this.next();
        },
        (err: any) => {
          this.systemMessageService.systemErrorMessage = 'Не удалось обновить кеш';
          this.next();
        }
      );
    } else {
      this.next();
    }
  }

  private next(): void {
    this.pickingGoodsApiService.next().subscribe(
      (res: any) => this.handleNext(res),
      (err: any) => this.handleError(err)
    );
  }

  private handleNext(ans: any): void {
    if (ans.error === true) {
      this.handleError(ans.message);
      if (ans.code === 3) {
        this.router.navigate(['picking'], { relativeTo: this.route.root });
      }
    } else if (ans.complete) {
      this.router.navigate(['complete-task'], { relativeTo: this.route.parent });
    } else {
      this.pickingGoodsApiService.virtualPallet = ans.virtual_pallet;
      this.pickingGoodsApiService.setActivePallet(ans);
      if (ans.pause) {
        this.pause.open();
      } else {
        this.idle = this.idleService.init(this.pickingGoodsApiService.idleTimeout)
          .subscribe(() => this.handlePausePickingBtn());
      }
    }
    this.rbs.finalScreen();
  }

  handlePalletBarcode(event: any): void {
    this.systemMessageService.clearMessages();
    this.rbs.setDownloadScreen();
    this.barcodeService
      .identifyBarcode(event.value)
      .subscribe(
        (res: any) => this.handleIdentifyBarcode(res),
        (err: any) => this.handleError(err)
      );
  }

  onScan(value) {
    this.handlePalletBarcode({value});
  }

  private handleIdentifyBarcode(ans: any): void {
    if (ans['error'] === false) {
      if (ans.barcodetype === NewBarcodeTypes.pallet) {
        if (ans.barcode === this.pickingGoodsApiService.activePallet['pallet_barcode']) {
          this.router.navigate(['wares'], { relativeTo: this.route.parent });
        } else {
          this.systemMessageService.systemErrorMessage = 'Отсканирована не та паллета';
          this.rbs.finalScreen();
        }
      }
    } else {
      this.handleError(ans['mes']);
    }
  }


  handlePalletIsNotExist(): void {
    this.areYouSure.open(
      'Подтверждение действия',
      'Вы уверены, что паллета со штрихкодом ' + this.pickingGoodsApiService.activePallet['pallet_barcode'] + ' нет на данном МП?');
  }

  handleAreYouSure(event: Object): void {
    this.systemMessageService.clearMessages();
    if (event['value'] === true) {
      this.removePalletFromSite();
    }
  }

  private removePalletFromSite(): void {
    this.rbs.setDownloadScreen();
    this.pickingGoodsApiService.noPallet().subscribe(
      (res: any) => {
        if (res.error === true) {
          this.handleError(res.message);
        } else {
          this.systemMessageService.systemSuccessMessage =
            'Паллета ' + this.pickingGoodsApiService.activePallet['pallet_barcode'] + 'перенесена в корзину';
          this.nextPallet();
          this.rbs.finalScreen();
        }
      }
    );
  }

  handlePausePickingBtn(): void {
    this.rbs.setDownloadScreen();
    this.pickingGoodsApiService.pausePicking().subscribe(
      (res: any) => {
        this.rbs.finalScreen();
        this.pause.open();
      },
      (err: any) => this.handleError(err)
    );
  }

  handlePausePicking(event: any): void {
    if (event.success === true) {
      this.nextPallet();
    }
  }

  private handleError(err: any): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
  }
}
