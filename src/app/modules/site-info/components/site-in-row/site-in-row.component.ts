import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { SiteInfoService } from '../../../shared/services/site-info.service';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { PalletTwiceComponent } from '../modal/pallet-twice/pallet-twice.component';
import { Glyph } from './glyph';
import { Btn } from './btn';
import { Mode } from './mode';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import { SystemMessageService } from '../../../shared/services/system-message.service'

@Component({
  selector: 'app-site-in-row',
  templateUrl: './site-in-row.component.html',
  styleUrls: ['./site-in-row.component.css']
})
export class SiteInRowComponent implements OnInit {

  @ViewChild(AreYouSureComponent)
  areYouSure: AreYouSureComponent;

  @ViewChild(PalletTwiceComponent)
  palletTwiceComponent: PalletTwiceComponent;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  msg: string;
  completeBtnClass: string;

  private currentPosition: number;

  constructor (
    private barcodeService: BarcodeService,
    private router: Router,
    private route: ActivatedRoute,
    public localService: SiteInfoService,
    private msgService: SystemMessageService
  ) {}

  private handleError(msg: string): void {
    this.msgService.systemErrorMessage = msg
    this.qpb.hideBar();
    this.rbs.finalScreen();
    this.completeBtnClass = '';
  }

  ngOnInit() {
    this.clearMsg();
    this.currentPosition = 1;
    this.qpb.showBar();
    this.completeBtnClass = '';

    this.localService
        .viewPalletsInARow(this.localService.site.barcode)
        .subscribe(
          (res: any) => this.createRows(res),
          (err: any) => this.handleError(err)
        );
  }

  private createRows(data: any): void {
    const palletList: Array<Object> = [];

    if (data.error === false) {
      let idx = 1
      for (const item of data.data.sort(this.sortPalletList1S)) {
        const obj: any = {
          barcode: item['pallet'],
          positionFrom1C: item['position'],
          positionFact: idx,
          positionStart: idx,
          isChecked: false,
          glyph: Glyph.circle,
          btn: Btn.default
        };

        palletList.push(obj)
        idx++
      }
    } else {
      this.handleError(data.mes)
    }
    this.localService.rows = palletList.sort((x,y)=>{
      if (x['positionFrom1C'] > y['positionFrom1C']) {
        return 1
      } else if (x['positionFrom1C'] < y['positionFrom1C']) {
        return -1
      } else {
        return 0
      }
    });

    this.qpb.hideBar();
  }

  private sortPalletList1S(item1, item2): number {
    return item1.positionFrom1C > item2.positionFrom1C ? 1 : -1;
  }

  private sortByPosition(item1, item2): number {
    return item1.positionFact > item2.positionFact ? 1 : -1
  }

  private clearMsg(): void {
    this.msgService.clearMessages()
    this.msg = 'Отсканируйте паллеты в ряду в порядке их расположения';
  }

  handleFind(event: any): void {
    this.clearMsg();
    this.qpb.showBar();

    this.barcodeService
        .identifyBarcode(event.value.toUpperCase())
        .subscribe(
          (res: any) => this.handleAnswer(res),
          (err: any) => this.handleError(err)
        );
  }

  onScan(value) {
    this.handleFind({value})
  }

  private handleAnswer(ans: any): void {
    if (ans.barcodetype === NewBarcodeTypes.pallet) {
      this.pushPalletInARow(ans);
    } else {
      this.handleError('Отсканирован неверный тип ШК');
    }
  }

  private pushPalletInARow(data): void {
    if (!this.palletIsExistOnRow(data.barcode)) {
      this.addToPalletList(data);
    }

    this.correlation();
    this.localService.rows.sort(this.sortByPosition);

    this.qpb.hideBar();
  }

  private palletIsExistOnRow(barcode: string): boolean {
    for (const item of this.localService.rows) {
      if (item['barcode'] === barcode) {
        if (item['isChecked'] === true) {
          this.palletTwiceComponent.showWindow(item);
        } else {
          this.moveArrayChunks();
          item['positionFact'] = this.currentPosition;
          item['isChecked'] = true;
          this.currentPosition++;
        }

        return true;
      }
    }

    return false;
  }

  private addToPalletList(pallet: any): void {
    const obj: Object = {
      barcode: pallet.barcode,
      positionFact: this.currentPosition,
      positionFrom1C: 0,
      positionStart: this.currentPosition,
      isChecked: true,
      glyph: Glyph.plus,
      btn: Btn.primary
    };

    this.moveArrayChunks();

    this.localService.rows.push(obj);
    this.localService.rows.sort(this.sortByPosition);
  }

  private correlation(): void {
    for (const item of this.localService.rows) {
      if (item['isChecked']) {
        if (item['positionFact'] === item['positionStart']) {
          item['btn'] = Btn.success;
          item['glyph'] = Glyph.ok;
        } else if (item['positionFact'] > item['positionStart']) {
          item['btn'] = Btn.warning;
          item['glyph'] = Glyph.arrowDown;
        } else if (item['positionFact'] < item['positionStart']) {
          item['btn'] = Btn.warning;
          item['glyph'] = Glyph.arrowUp;
        }

        if (item['positionFrom1C'] === 0) {
          item['btn'] = Btn.primary;
          item['glyph'] = Glyph.plus;
        }
      }
    }
  }

  private moveArrayChunks(): void {
    for (let i = this.currentPosition - 1; i < this.localService.rows.length; i++) {
      this.localService.rows[i]['positionFact'] += 1
    }
  }

  private toMainComponent(): void {
    this.router.navigate(['mp'], {relativeTo: this.route.root});
  }

  tryToComplete(): void {
    const unchecked: string = this.getUncheckedList();

    if (unchecked.length > 0) {
      this.areYouSure.open(
        '',
        'Вы уверены, что хотите завершить выверку данного местоположения? (' + this.localService.site.sitename + '). ',
        'Данные местоположения не были отсканированы:' + unchecked
      );
    } else {
      this.areYouSure.open(
        '',
        'Вы уверены, что хотите завершить выверку данного местоположения? (' + this.localService.site.sitename + ')'
        );
    }
  }

  private getUncheckedList(): string {
    let strArray = '';

    for (const item of this.localService.rows) {
      if (item['btn'] === Btn.default) {
        strArray += ' ' + item['barcode'];
      }
    }

    return strArray;
  }

  complete(event: any): void {
    if (event.value === true) {
      this.rbs.setDownloadScreen();
      this.completeBtnClass = 'disabled';
      this.localService
          .movePalletInARow(this.localService.site.barcode, this.getArrayForSending())
          .subscribe(
            (res: any) => this.handleCompleteAnswer(res),
            (err: any) => this.handleError(err)
          );
    }
  }

  private getArrayForSending(): Array<Object> {
    const palletListForSending: Array<Object> = [];

    for (const item of this.localService.rows) {
      if (item['isChecked'] === false) {
        continue;
      }

      const chunk: Object = {
        pallet: item['barcode'],
        position: item['positionFact']
      };

      palletListForSending.push(chunk);
    }

    return palletListForSending;
  }

  private handleCompleteAnswer(ans: Object): void {
    if (ans['error'] === false) {
      this.router.navigate(['mp'], {relativeTo: this.route.root});
    } else {
      this.handleError(ans['mes']);
    }
  }

  handlePalletTwice(mode: Object): void {
    if (mode['value'] === Mode.restart) {
      this.ngOnInit();
    }
  }
}
