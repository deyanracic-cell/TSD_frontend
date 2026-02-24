import {Component, OnDestroy, OnInit} from '@angular/core';
import {Observable, Subscription} from 'rxjs';
import {Interface, InterfaceWare, SoftChequeWare, WareInterface} from '../../helpers/soft-cheque-generation.models';
import {ComponentHandlers} from '../../../../helpers/handlers';
import {SoftChequeGenerationStore} from '../../helpers/soft-cheque-generation.store';
import {ActivatedRoute, Router} from '@angular/router';
import {RequestBlockScreenService} from '../../../shared/services/request-block-screen.service';
import {fromMobx} from '../../../../helpers/from-mobx';
import {SoftChequeGenerationErrors} from '../../helpers/soft-cheque-generation.errors';
import {SoftChequeGenerationService} from '../../services/soft-cheque-generation.service';
import {finalize} from 'rxjs/operators';

@ComponentHandlers()
@Component({
  selector: 'app-soft-cheque-generation-view',
  templateUrl: './soft-cheque-generation-view.component.html',
  styleUrls: ['./soft-cheque-generation-view.component.css']
})
export class SoftChequeGenerationViewComponent implements OnInit, OnDestroy {

  private subscriptions: Subscription[];
  interface$: Observable<Interface>;
  interface: Interface;
  loading$: Observable<boolean>;
  handleMessage: MessageHandler;
  pickedWares: {
    [wareId: string]: SoftChequeWare
  } = {};
  view: 'card'|'list' = 'card';
  interfaceWares: SoftChequeWare[] = [];

  elementsOnPageInput = 4
  elementsOnPage = 15;
  page = 1;
  pagesCount = 1;

  constructor(
    private store: SoftChequeGenerationStore,
    private router: Router,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
    private service: SoftChequeGenerationService,
  ) {
    this.interface$ = fromMobx(() => this.store.interface$);
    this.loading$ = fromMobx(() => store.loading$);
  }

  get chequeWares() {
    return Object.keys(this.pickedWares).map(key => this.pickedWares[key]);
  }
  get chequePrice() {
    return Object.keys(this.pickedWares)
      .reduce(
        (acc, key) =>
          acc +
          this.pickedWares[key].quantity *
          this.pickedWares[key].ware.unit.ratio *
          this.pickedWares[key].ware.ware.price,
        0);
  }

  ngOnInit() {
    this.subscriptions = [
      this.loading$.subscribe(
        loading => loading ? this.rbs.setDownloadScreen() : this.rbs.finalScreen()
      ),
      this.interface$.subscribe(
        ifc => {
          if (ifc) {
            this.interface = ifc;
            this.getInterfaceWares();
          } else {
            this.router.navigate(['/soft-cheque'])
          }
        }),
    ];
    this.store.getInterface(true);
  }
  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  addWare(iWare: InterfaceWare): void {
    if (this.pickedWares[iWare.ware.id]) {
      this.pickedWares[iWare.ware.id].quantity++;
    } else {
      this.pickedWares[iWare.ware.id] = new SoftChequeWare({
        ware: iWare,
        quantity: 1
      });
    }
    event.stopPropagation();
  }

  removeWare(iWare: InterfaceWare): void {
    if (this.pickedWares[iWare.ware.id]) {
      this.pickedWares[iWare.ware.id].quantity--;
      if (!this.pickedWares[iWare.ware.id].quantity) {
        delete this.pickedWares[iWare.ware.id];
      }
    }
    event.stopPropagation();
  }

  createCheque(): void {
    const chequeWares = this.chequeWares;
    if (!this.chequeWares.length) {
      this.handleMessage(SoftChequeGenerationErrors.noChequeWares);
    } else {
      this.rbs.setDownloadScreen();
      this.service.postInterfaceCheque(this.interface.id, chequeWares)
        .pipe(finalize(() => this.rbs.finalScreen()))
        .subscribe(
          res => {
            this.handleMessage(SoftChequeGenerationErrors.successCreateCheque, 'success');
            this.clearCheque();
          },
          err => this.handleMessage(err)
        );
    }
  }

  chequeReady(): boolean {
    return !!this.chequeWares.length;
  }

  clearCheque(): void {
    this.pickedWares = {};
  }

  editInterface(): void {
    this.router.navigate(['edit'], {relativeTo: this.route.parent})
  }

  toMain(): void {
    this.router.navigate(['soft-cheque'], {relativeTo: this.route.root});
  }

  changeView(): void {
    this.view = this.view === 'card' ? 'list' : 'card';
  }

  getInterfaceWares() {
    this.pagesCount = Math.ceil(this.interface.wares.length / this.elementsOnPage);
    this.interfaceWares = Array(this.elementsOnPage).fill(null).reduce((acc, _, i) => {
      const wi = (this.page - 1) * this.elementsOnPage + i;
      if (this.interface.wares[wi]) {
        acc.push(this.interface.wares[wi]);
      }
      return acc;
    }, []);
  }

  changePage(diff = 1): void {
    if ((this.page === this.pagesCount && diff > 0) || (this.page === 1 && diff < 0)) {
      return
    }
    this.page += diff;
    this.getInterfaceWares();
  }
}
