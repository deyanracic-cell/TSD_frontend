import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { DirectionsStatusEnum, MixPalletDirectionModel, MixPalletModel } from '../../models/mix-pallet.model';
import { map, take, takeUntil, tap } from 'rxjs/operators';
import { WorkWithPalletMixStore } from '../../services/work-with-pallet-mix.store';
import { fromMobx } from '../../../../helpers/from-mobx';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { FormControl, FormGroup } from '@angular/forms';
import { MatCheckbox } from '@angular/material/checkbox';

@Component({
  selector: 'app-work-with-pallet-mix',
  templateUrl: './work-with-pallet-mix.component.html',
  styleUrls: ['./work-with-pallet-mix.component.scss'],
})
export class WorkWithPalletMixComponent implements OnInit, OnDestroy {

  @ViewChild('pickDirectionTemplate')
  private pickDirectionTemplate: TemplateRef<any>;

  pallets$: Observable<MixPalletModel[]>;
  palletsLoading$: Observable<boolean>;
  directions$: Observable<MixPalletDirectionModel[]>;
  direction$: Observable<MixPalletDirectionModel>;
  directionName$: Observable<string>;
  haveSplitPallets$: Observable<boolean>;
  private destroy$ = new Subject();
  palletsDirections = {};
  directionStatus = DirectionsStatusEnum;
  checkedPallets = 0;
  private splitPalletsBarcode = {};
  cancelPallets = 0;
  private cancelPalletsBarcode = {};
  checkedPalletsBarcode = {};
  mixPalletSplitPermission = false;

  constructor(
    private store: WorkWithPalletMixStore,
    private bottomSheet: MatBottomSheet,
    private dialog: MatDialog,
    private router: Router,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
    private messenger: SystemMessageService,
  ) { }

  ngOnInit() {
    this.pallets$ = fromMobx(() => this.store.pallets$);
    this.haveSplitPallets$ = fromMobx(() => this.store.haveSplitPallets$);
    this.store.getPallets(0, this.destroy$);
    this.palletsLoading$ = fromMobx(() => this.store.palletsLoading$);
    this.directions$ = fromMobx(() => this.store.directions$);
    this.direction$ = fromMobx(() => this.store.direction$);
    this.directionName$ = this.direction$.pipe(map(d => d ? d.name : null));
    fromMobx(() => this.store.loading$)
      .pipe(takeUntil(this.destroy$))
      .subscribe(l => l ? this.rbs.setDownloadScreen() : this.rbs.finalScreen());
    fromMobx(() => this.store.palletsObj$)
      .pipe(takeUntil(this.destroy$))
      .subscribe(palletsObj => {
        this.cancelPalletsBarcode = {};
        this.splitPalletsBarcode = {};
        Object.keys(this.checkedPalletsBarcode).forEach(barcode => {
          if (!palletsObj[barcode]) {
            delete this.checkedPalletsBarcode[barcode];
          } else {
            if (palletsObj[barcode].splited) {
              this.cancelPalletsBarcode[barcode] = true;
            } else {
              this.splitPalletsBarcode[barcode] = true;
            }
          }
        });
        this.checkedPallets = Object.keys(this.splitPalletsBarcode).length;
        this.cancelPallets = Object.keys(this.cancelPalletsBarcode).length;
      });
    this.mixPalletSplitPermission = this.store.mixPalletSplitPermissions;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onScan(value) {
    this.handleFind({value});
  }

  handleFind(event) {
    if (event['value']) {
      const s = fromMobx(() => this.store.pallet$(event['value']))
        .pipe(take(1))
        .subscribe(pallet => {
          if (pallet) {
            if (pallet.splited) {
              this.store.setSplitPallet(pallet);
              this.router.navigate(['split'], {relativeTo: this.route.parent})
                .then(() => s.unsubscribe());
            } else {
              this.palletChecked(true, pallet);
            }
          } else {
            this.messenger.systemErrorMessage = 'Паллет с таким ШК отсутствует';
          }
        });
      s.unsubscribe();
    }
  }

  getPallets(): void {
    // FIXME
    this.checkedPallets = 0;
    this.cancelPallets = 0;
    this.checkedPalletsBarcode = {};
    this.cancelPalletsBarcode = {};
    this.splitPalletsBarcode = {};
    this.store.getPallets();
  }

  pickDirection(): void {
    const dialogRef = this.dialog.open(this.pickDirectionTemplate);
    dialogRef.afterClosed()
      .subscribe(direction => direction !== undefined && this.store.pickDirection(direction || null));
  }

  getPalletWares(p: MixPalletModel): void {
    if (p.directionsStatus !== DirectionsStatusEnum.LOADED) {
      this.store.getPalletWares(p);
    }
    if (!this.palletsDirections[p.palletBarcode]) {
      this.palletsDirections[p.palletBarcode] = {};
    } else {
      this.palletsDirections[p.palletBarcode] = null;
    }
  }

  expandWares(p: MixPalletModel, d: MixPalletDirectionModel): void {
    if (!this.palletsDirections[p.palletBarcode]) {
      this.palletsDirections[p.palletBarcode] = {};
    }
    this.palletsDirections[p.palletBarcode][d.code] = !this.palletsDirections[p.palletBarcode][d.code];
  }

  palletChecked(checked: boolean, p: MixPalletModel): void {
    if (p.splited) {
      this.cancelPalletsBarcode[p.palletBarcode] = !this.cancelPalletsBarcode[p.palletBarcode];
      this.cancelPallets = Object.keys(this.cancelPalletsBarcode).filter(barcode => this.cancelPalletsBarcode[barcode]).length;
    } else {
      this.splitPalletsBarcode[p.palletBarcode] = !this.splitPalletsBarcode[p.palletBarcode];
      this.checkedPallets = Object.keys(this.splitPalletsBarcode).filter(barcode => this.splitPalletsBarcode[barcode]).length;
    }
    this.checkedPalletsBarcode[p.palletBarcode] = !this.checkedPalletsBarcode[p.palletBarcode];
  }

  splitPallets(): void {
    this.store.setSplitPallets(Object.keys(this.splitPalletsBarcode).reduce((acc, barcode) => {
      if (this.splitPalletsBarcode[barcode]) {
        acc.push(barcode);
      }
      return acc;
    }, []));
    this.router.navigate(['print'], {relativeTo: this.route.parent}).then();
  }

  cancelSplitPallets(): void {
    this.store.cancelSplitPallets(Object.keys(this.cancelPalletsBarcode));
  }
}
