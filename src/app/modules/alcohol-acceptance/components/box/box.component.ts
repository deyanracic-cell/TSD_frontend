import { Component, OnInit } from '@angular/core';
import { AlcoholAcceptanceStore } from '../../helpers/alcohol-acceptance.store';
import { Box, Ware } from '../../helpers/alcohol-acceptance.models';
import { Observable, Subscription } from 'rxjs';
import { fromMobx } from 'app/helpers/from-mobx';
import { ModalInner } from '../popup/modal/modal.interface';
import { RescanWaresComponent } from '../rescan-wares/rescan-wares.component';

@Component({
  selector: 'alcohol-acceptance-box',
  templateUrl: './box.component.html',
  styleUrls: ['./box.component.css']
})
export class BoxComponent implements OnInit, ModalInner {

  box: Box;
  box$: Observable<Box>;
  subscription: Subscription[]; 
  panelOpenState: false;

  closeModal: Function;
  changeModalComponent: Function;

  constructor(
    private store: AlcoholAcceptanceStore
  ) { }

  ngOnInit() {
    this.box = this.store.activeBox;
    this.box$ = fromMobx(() => this.store.activeBox);
    this.subscription = [
      this.box$.subscribe(box => {
        this.box = box;
        if(box === null) {
          this.closeModal && this.closeModal()
        }
      })
    ]
  }

  ngOnDestroy() {
    this.subscription.forEach(s => s.unsubscribe())
  }

  deleteBox() {
    this.store.deleteBox();
  }

  clearBox() {
    this.store.clearBox();
  }

  rescanBox() {
    this.store.setForceRescanWares(true);
    this.store.activeBox.clearRescan();
    this.changeModalComponent(RescanWaresComponent);
  }

  getBoxCount(ware: Ware) {
    return ware.boxInfo.find(({ barcode }) => barcode === this.box.barcode).count;
  }

}
