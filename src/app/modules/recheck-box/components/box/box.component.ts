import { Component, OnInit, Type } from '@angular/core';
import { RecheckBoxStore } from '../../services/recheck-box.store';
import { Box, Ware } from '../../models/recheck-box.models';
import { Observable, Subscription } from 'rxjs';
import { fromMobx } from 'app/helpers/from-mobx';
import { Screen } from '../../models/screen.model';
import { RescanWaresComponent } from '../rescan-wares/rescan-wares.component';
import { BarcodeService } from 'app/modules/shared/services/barcode.service';
import { NewBarcodeTypes } from 'app/models/barcode-types.model';

@Component({
  selector: 'alcohol-acceptance-box',
  templateUrl: './box.component.html',
  styleUrls: ['./box.component.css']
})
export class BoxComponent implements OnInit, Screen {

  box: Box
  box$: Observable<Box>
  subscription: Subscription[]
  panelOpenState: false

  goBack: ()=> void
  setScreen: (screen: Type<any>) => void

  constructor(
    private store: RecheckBoxStore,
    private barcodeService: BarcodeService,
  ) { }

  ngOnInit() {
    this.box = this.store.box;
    this.box$ = fromMobx(() => this.store.box);
    this.subscription = [
      this.box$.subscribe(box => this.box = box)
    ]
  }

  ngOnDestroy() {
    this.subscription.forEach(s => s.unsubscribe())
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

  handlerBarcodeInfo(ans: Object) {
    if(ans["error"]) {
      throw Error(ans["mes"]);
    }
    if(~[NewBarcodeTypes.box].indexOf(ans["barcodetype"])) { 
      this.store.setActiveBox(ans["barcode"], ans["data"]);
    }
    else {
      throw Error("Отсканируйте коробку")
    }
  }

  // deleteBox() {
  //   this.store.deleteBox();
  // }

  clearBox() {
    this.store.clearBox();
  }

  rescanBox() {
    this.store.box.deployReScanWares();
    this.setScreen(RescanWaresComponent);
  }

  getBoxCount(ware: Ware) {
    return ware.boxInfo.find(({ barcode }) => barcode === this.box.barcode).count;
  }

}
