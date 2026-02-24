import { Component, OnInit, OnDestroy, ViewChild, ElementRef, Type } from '@angular/core';
import { Box } from '../../models/recheck-box.models';
import { Observable, Subscription } from 'rxjs';
import { RecheckBoxStore } from '../../services/recheck-box.store';
import { fromMobx } from 'app/helpers/from-mobx';
import { BarcodeService } from 'app/modules/shared/services/barcode.service';
import { ComponentHandlers } from 'app/helpers/handlers';
import { NewBarcodeTypes } from 'app/models/barcode-types.model';
import { FindComponent } from 'app/modules/shared/components/find/find.component';
import { Screen } from '../../models/screen.model';

@ComponentHandlers()
@Component({
  selector: 'alcohol-acceptance-rescan-wares',
  templateUrl: './rescan-wares.component.html',
  styleUrls: ['./rescan-wares.component.css']
})
export class RescanWaresComponent implements OnInit, OnDestroy, Screen {

  activeBox: Box;
  activeBox$: Observable<Box>;
  recheckBoxWares$: Observable<boolean>;
  subscriptions: Subscription[];
  handleMessage: MessageHandler;
  forceRescanWaresInBox: boolean;
  forceRescanWaresInBox$: Observable<boolean>;
  flagIsEntry: boolean =  false;

  @ViewChild('findComponent') findComponent: FindComponent;

  goBack: () => void
  setScreen: (screen: Type<any>) => void

  constructor(
    private store: RecheckBoxStore,
    private barcodeService: BarcodeService,
  ) { }

  ngOnInit() {
    this.flagIsEntry = true;
    this.activeBox$ = fromMobx(() => this.store.box);
    this.recheckBoxWares$ = fromMobx(() => this.store.recheckBoxWares);
    this.subscriptions = [
      this.activeBox$.subscribe(activeBox => this.activeBox = activeBox),
      this.recheckBoxWares$.subscribe(recheckBoxWares => {
        !recheckBoxWares
        && this.flagIsEntry
      }),
    ];
  }

  ngOnDestroy() {
    this.flagIsEntry = false;
    this.subscriptions.forEach(s => s.unsubscribe());
    this.findComponent.ngOnDestroy();
  }

  onScan = (value) => {
    this.changeOn({ value });
  }

  changeOn({ value }) {
    if (value && !this.store.loading) {
      this.store.request(
        () => this.barcodeService.identifyBarcode(value),
        (ans: Object) => this.handlerBarcodeInfo(ans)
      )
    }
  }

  cancelRescan() {
    this.store.setRecheckBoxWares(false)
  }

  handlerBarcodeInfo(ans) {
    
    if(ans["error"]) {
      throw Error(ans["mes"]);
    }

    if(~[
      NewBarcodeTypes.mark, 
      NewBarcodeTypes.mark2018, 
      NewBarcodeTypes.mark_2018
    ].indexOf(ans["barcodetype"])) {

      let boxWare = this.activeBox.findWare(ans["data"]["code"]);

      if (!boxWare) {
        throw Error("Товар не найден");
      }

      let alcoMark = boxWare.findAlcoMark(ans["barcode"]);

      if (alcoMark) {
        boxWare.addRescan(alcoMark);
        this.activeBox.deployReScanWares();
        this.handleMessage("Товар в коробке!", "success");
      }
      else {
        throw Error("Алкомарка не найдена");
      }
    }
    
    else {
      throw Error("Неверный шк, отсканируйте алкомарку");
    }
  }

  isResetDisable(): boolean {
    return !this.activeBox.deployedWares.length && this.activeBox.deployedWares.some(
      ({rescan, compound}) => rescan || compound.length && compound.some(({rescan}) => rescan)
    )
  }

  isComplete(): boolean {
    return this.activeBox.deployedWares.length && this.activeBox.deployedWares.every(
      ({rescan, compound}) => rescan || compound.length && compound.every(({rescan}) => rescan)
    )
  }

  reset() {
    this.activeBox.clearRescan()
  }
}
