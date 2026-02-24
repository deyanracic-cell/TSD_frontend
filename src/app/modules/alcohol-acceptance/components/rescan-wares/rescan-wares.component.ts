import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { Box, Task } from '../../helpers/alcohol-acceptance.models';
import { Observable, Subscription } from 'rxjs';
import { ModalInner } from '../popup/modal/modal.interface';
import { AlcoholAcceptanceStore } from '../../helpers/alcohol-acceptance.store';
import { fromMobx } from 'app/helpers/from-mobx';
import { BarcodeService } from 'app/modules/shared/services/barcode.service';
import { ComponentHandlers } from 'app/helpers/handlers';
import { AlcoholAcceptanceError, typesError } from '../../helpers/alcohol-acceptance.exceptions';
import { NewBarcodeTypes } from 'app/models/barcode-types.model';
import { FindComponent } from 'app/modules/shared/components/find/find.component';

@ComponentHandlers()
@Component({
  selector: 'alcohol-acceptance-rescan-wares',
  templateUrl: './rescan-wares.component.html',
  styleUrls: ['./rescan-wares.component.css']
})
export class RescanWaresComponent implements OnInit, OnDestroy, ModalInner {

  activeBox: Box;
  activeBox$: Observable<Box>;
  recheckBoxWares$: Observable<{value: boolean}>;
  closeModal: () => void;
  subscriptions: Subscription[];
  handleMessage: MessageHandler;
  activeTask: Task;
  activeTask$: Observable<Task>;
  forceRescanWaresInBox: boolean;
  forceRescanWaresInBox$: Observable<boolean>;
  flagIsEntry: boolean =  false;

  @ViewChild('findComponent') findComponent: FindComponent;

  constructor(
    private store: AlcoholAcceptanceStore,
    private barcodeService: BarcodeService,
  ) { }

  ngOnInit() {
    this.flagIsEntry = true;
    this.activeBox$ = fromMobx(() => this.store.activeBox);
    this.activeTask$ = fromMobx(() => this.store.activeTask);
    this.recheckBoxWares$ = fromMobx(() => this.store.recheckBoxWares);
    this.forceRescanWaresInBox$ = fromMobx(() => this.store.forceRescanWaresInBox);
    this.subscriptions = [
      this.activeBox$.subscribe(activeBox => this.activeBox = activeBox),
      this.activeTask$.subscribe(activeTask => this.activeTask = activeTask),
      this.recheckBoxWares$.subscribe(recheckBoxWares => {
        !recheckBoxWares.value
        && this.flagIsEntry
        && !this.store._forceRescanWaresInBox
        
      }),
      this.forceRescanWaresInBox$.subscribe(forceRescanWaresInBox => {
        this.forceRescanWaresInBox = forceRescanWaresInBox;
        !forceRescanWaresInBox && !this.store.recheckBoxWares.value && this.closeModal();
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
    this.store.setForceRescanWares(false);
  }

  handlerBarcodeInfo(ans) {
    if(ans["error"]) {
      throw Error(ans["mes"]);
    }

    if(~[NewBarcodeTypes.mark, NewBarcodeTypes.mark2018, NewBarcodeTypes.mark_2018].indexOf(ans["barcodetype"])) {
      let boxWare = this.activeBox.findWare(ans["data"]["code"]);
      if (!boxWare) {
        throw new AlcoholAcceptanceError(typesError.ERROR_ABSENTS_WARE_IN_DOC);
      }
      let ware = this.activeTask.findWare(boxWare.waresCode);

      if (!ware) {
        throw new AlcoholAcceptanceError(typesError.ERROR_ABSENTS_WARE_IN_DOC);
      }

      let alcoMark = boxWare && boxWare.findAlcoMark(ans["barcode"]);
      if (!alcoMark || !alcoMark.serialNumber) {
        alcoMark = {
          type: NewBarcodeTypes.mark === ans["barcodetype"] ? 'mark' : 'mark2018',
          mark: ans["barcode"],
          serialNumber: "",
          wareCode: ans["data"]["code"]
        }
        ware.updateInfo({
          compoundAlcohol: boxWare.compoundAlcohol,
          compound: boxWare.compound,
          alcohol: boxWare.alcohol
        });
        ware.setBoxInfo(boxWare.boxInfo);
        ware.setRescan(boxWare.rescan);
        ware.setAlcoMarks(boxWare._alcoMarks)
        ware.addOrUpdateAlcomark(alcoMark);
        this.store.activeTask.setActiveWare(ware);
        this.closeModal();
      }
      else {
        boxWare.addRescan(alcoMark);
        this.activeBox.deployReScanWares();
        this.handleMessage("Товар в коробке!", "success");
      }
    }
    
    else {
      throw new AlcoholAcceptanceError(typesError.ERROR_NOT_ALCOMARK)
    }
  }
}
