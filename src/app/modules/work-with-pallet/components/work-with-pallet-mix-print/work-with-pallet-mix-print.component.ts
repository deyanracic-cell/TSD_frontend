import { Component, OnDestroy, OnInit } from '@angular/core';
import { WorkWithPalletMixStore } from '../../services/work-with-pallet-mix.store';
import { Observable, Subject } from 'rxjs';
import { MixPalletModel } from '../../models/mix-pallet.model';
import { fromMobx } from '../../../../helpers/from-mobx';
import { takeUntil, tap } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';

@Component({
  selector: 'app-work-with-pallet-mix-print',
  templateUrl: './work-with-pallet-mix-print.component.html',
  styleUrls: ['./work-with-pallet-mix-print.component.css']
})
export class WorkWithPalletMixPrintComponent implements OnInit, OnDestroy {

  pallets$: Observable<MixPalletModel[]>;
  private destroy$ = new Subject();

  constructor(
    private store: WorkWithPalletMixStore,
    private router: Router,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
  ) { }

  ngOnInit() {
    this.pallets$ = fromMobx(() => this.store.splitPallets$)
      .pipe(tap(pallets => {
        if (!pallets.length) {
          this.router.navigate(['../mix'], {relativeTo: this.route.parent}).then();
        }
      }));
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
      this.store.printAndSplitPallets(event['value']).then(() => this.router.navigate(['../mix'], {relativeTo: this.route.parent}));
    }
  }

  onScan(value) {
    this.changeOn({value});
  }

}
