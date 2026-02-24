import { Component, OnInit, OnDestroy } from '@angular/core';
import { SoftChequeGenerationStore } from '../../helpers/soft-cheque-generation.store';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import { fromMobx } from '../../../../helpers/from-mobx';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { Interface } from '../../helpers/soft-cheque-generation.models';
import {FormControl, Validators} from '@angular/forms';

@ComponentHandlers()
@Component({
  selector: 'app-soft-cheque-generation-interfaces',
  templateUrl: './soft-cheque-generation-interfaces.component.html',
  styleUrls: ['./soft-cheque-generation-interfaces.component.css']
})
export class SoftChequeGenerationInterfacesComponent implements OnInit, OnDestroy {

  private handleMessage: MessageHandler;
  private subscriptions: Subscription[];
  loading$: Observable<boolean>;
  interfaces$: Observable<Interface[]>;

  interfaceName: string;
  formControl = new FormControl(this.interfaceName, [Validators.required]);

  constructor(
    private store: SoftChequeGenerationStore,
    private router: Router,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
  ) {
    this.loading$ = fromMobx(() => store.loading$);
    this.interfaces$ = fromMobx(() => store.interfaces$);
  }

  ngOnInit() {
    this.subscriptions = [
      this.loading$.subscribe(loading => loading ? this.rbs.setDownloadScreen() : this.rbs.finalScreen()),
    ];
    this.store.getInterfaces();
  }
  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  createInterface(): void {
    if (this.formControl.valid) {
      this.store.createInterface(this.formControl.value);
      this.formControl.setValue('');
    }
  }

  deleteInterface(ifc: Interface): void {
    this.store.deleteInterface(ifc);
  }

  editInterface(ifc: Interface): void {
    this.store.setInterface(ifc);
    this.router.navigate(['edit'], {relativeTo: this.route.parent});
  }

  pickInterface(ifc: Interface): void {
    this.store.setInterface(ifc);
    this.router.navigate(['view'], {relativeTo: this.route.parent});
  }
}
