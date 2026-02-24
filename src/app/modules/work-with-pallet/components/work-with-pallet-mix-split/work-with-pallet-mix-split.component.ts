import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { MixPalletDirectionModel, MixPalletModel } from '../../models/mix-pallet.model';
import { WorkWithPalletMixStore } from '../../services/work-with-pallet-mix.store';
import { fromMobx } from '../../../../helpers/from-mobx';
import { takeUntil, tap } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-work-with-pallet-mix-split',
  templateUrl: './work-with-pallet-mix-split.component.html',
  styleUrls: ['./work-with-pallet-mix-split.component.scss']
})
export class WorkWithPalletMixSplitComponent implements OnInit, OnDestroy {

  @ViewChild('reprintTemplate')
  private reprintTemplate: TemplateRef<any>;

  pallet$: Observable<MixPalletModel>;
  waresChangeAfterSplit$: Observable<boolean>;
  private destroy$ = new Subject();
  directionsWares: {[code: string]: boolean} = {};
  private reprintDialogRef: MatDialogRef<string, void>;
  private checkedDirections: {[code: string]: MixPalletDirectionModel} = {};
  checkedDirectionsNum = 0;

  constructor(
    private store: WorkWithPalletMixStore,
    private router: Router,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
    private dialog: MatDialog,
  ) { }

  ngOnInit() {
    this.pallet$ = fromMobx(() => this.store.splitPallet$)
      .pipe(
        tap((pallet: MixPalletModel) => {
          if (!pallet || !pallet.splited) {
            this.router.navigate(['../mix'], {relativeTo: this.route.parent})
              .then(() => this.store.setSplitPallet(null));
          }
        })
      );
    this.waresChangeAfterSplit$ = fromMobx(() => this.store.waresChangeAfterSplit$());
    fromMobx(() => this.store.loading$)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => loading ? this.rbs.setDownloadScreen() : this.rbs.finalScreen());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  changeOn(event) {
    if (event['value']) {
      if (this.reprintDialogRef) {
        const barcodes = Object.keys(this.checkedDirections).reduce((acc, key) => {
          const d = this.checkedDirections[key];
          if (d) {
            acc.push(d.directionPallet);
          }
          return acc;
        }, []);
        this.store.printDirectionPallets(barcodes, event['value']);
        // this.reprintDialogRef.close();
      } else {
        this.store.activateDirectionPallet(event['value']);
      }
    }
  }

  onScan(value) {
    this.changeOn({value});
  }

  checkDirection(checked: boolean, direction: MixPalletDirectionModel): void {
    this.checkedDirectionsNum += checked ? 1 : -1;
    if (checked) {
      this.checkedDirections[direction.code] = direction;
    } else {
      delete this.checkedDirections[direction.code];
    }
  }

  reprint(): void {
    if (this.checkedDirectionsNum) {
      this.reprintDialogRef = this.dialog.open(this.reprintTemplate, {
        data: Object.keys(this.checkedDirections).map(key => this.checkedDirections[key].directionPallet).join(', '),
      });
      this.reprintDialogRef.afterClosed().subscribe(() => this.reprintDialogRef = null);
    }
  }

  expandWares(direction: MixPalletDirectionModel): void {
    this.directionsWares[direction.code] = !this.directionsWares[direction.code];
  }
}
