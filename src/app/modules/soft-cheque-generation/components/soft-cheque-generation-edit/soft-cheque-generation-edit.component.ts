import {Component, OnDestroy, OnInit} from '@angular/core';
import {Observable, Subscription} from 'rxjs';
import {Interface, InterfaceWare, User} from '../../helpers/soft-cheque-generation.models';
import {SoftChequeGenerationStore} from '../../helpers/soft-cheque-generation.store';
import {ActivatedRoute, Router} from '@angular/router';
import {fromMobx} from '../../../../helpers/from-mobx';
import {ComponentHandlers, ResponseHandle} from '../../../../helpers/handlers';
import {RequestBlockScreenService} from '../../../shared/services/request-block-screen.service';
import {BarcodeService} from '../../../shared/services/barcode.service';
import {SoftChequeGenerationErrors} from '../../helpers/soft-cheque-generation.errors';
import {MatDialog} from '@angular/material';
import {SoftChequeGenerationEditUnitComponent} from './soft-cheque-generation-edit-unit/soft-cheque-generation-edit-unit.component';

@ComponentHandlers()
@Component({
  selector: 'app-soft-cheque-generation-edit',
  templateUrl: './soft-cheque-generation-edit.component.html',
  styleUrls: ['./soft-cheque-generation-edit.component.css']
})
export class SoftChequeGenerationEditComponent implements OnInit, OnDestroy {

  private subscriptions: Subscription[];
  interface$: Observable<Interface>;
  interface: Interface;
  loading$: Observable<boolean>;
  handleMessage: MessageHandler;
  mode: 'WARES'|'USERS' = 'WARES';
  placeholers = {
    WARES: 'ШК товара',
    USERS: 'ШК пользователя'
  };

  constructor(
    private store: SoftChequeGenerationStore,
    private router: Router,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
    private barcodeService: BarcodeService,
    private dialog: MatDialog,
  ) {
    this.interface$ = fromMobx(() => this.store.interface$);
    this.loading$ = fromMobx(() => store.loading$);
  }

  ngOnInit() {
    this.subscriptions = [
      this.loading$.subscribe(
        loading => loading ? this.rbs.setDownloadScreen() : this.rbs.finalScreen()
      ),
      this.interface$.subscribe(
        ifc =>
          ifc ? this.interface = ifc : this.router.navigate(['/soft-cheque'])) // FIXME
    ];
  }
  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  onScan(value) {
    this.handleFind({value: value});
  }

  handleFind(event): void {
    if (event['value']) {
      switch (this.mode) {
        case 'USERS':
          this.putUser(event['value']);
          break;
        case 'WARES':
        default:
          this.mode = 'WARES';
          this.rbs.setDownloadScreen();
          this.barcodeService.identifyBarcode(event['value']).subscribe(
            res => this.handleIdentifyBarcode(res),
            err => this.handleMessage(err),
            () => this.rbs.finalScreen()
          );
          break;
      }
    }
  }

  @ResponseHandle()
  private handleIdentifyBarcode(ans: Object): void {
    if (ans['barcodetype'] !== 'WARES') {
      this.handleMessage(SoftChequeGenerationErrors.wrongBarcodeType);
    } else {
      this.store.putInterfaceWare(ans['data']['code']);
    }
  }

  deleteInterfaceWare(interfaceWare: InterfaceWare): void {
    this.store.deleteInterfaceWare(interfaceWare);
  }

  putUser(barcode: string): void {
    this.store.putInterfaceUser(barcode);
  }

  deleteUser(user: User): void {
    this.store.deleteInterfaceUser(user);
  }

  editUnit(interfaceWare: InterfaceWare): void {
    const dialogRef = this.dialog.open(
      SoftChequeGenerationEditUnitComponent,
      {data: {interfaceWare: interfaceWare}, maxHeight: '90vh'}
      );
    dialogRef.afterClosed().subscribe(
      unit =>
        unit && this.store.setInterfaceWareUnit(interfaceWare, unit)
    );
  }

  toMain(): void {
    this.router.navigate(['soft-cheque'], {relativeTo: this.route.root});
  }

  toInterface(): void {
    this.router.navigate(['view'], {relativeTo: this.route.parent});
  }
}
