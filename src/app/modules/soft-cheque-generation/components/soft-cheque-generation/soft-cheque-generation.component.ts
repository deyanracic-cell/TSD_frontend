import { Component, OnDestroy, OnInit } from '@angular/core';
import { SoftChequeGenerationStore } from '../../helpers/soft-cheque-generation.store';
import { Observable, Subscription } from 'rxjs';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { fromMobx } from '../../../../helpers/from-mobx';

@ComponentHandlers()
@Component({
  selector: 'app-soft-cheque-generation',
  templateUrl: './soft-cheque-generation.component.html',
  styleUrls: ['./soft-cheque-generation.component.css']
})
export class SoftChequeGenerationComponent implements OnInit, OnDestroy {

  private handleMessage: MessageHandler;
  private subscriptions: Subscription[];
  message$: Observable<{text: string, type: MessageType}>;

  constructor(
    private store: SoftChequeGenerationStore,
  ) {
    this.message$ = fromMobx(() => store.message$);
  }

  ngOnInit() {
    this.subscriptions = [
      this.message$.subscribe(
        message => message && this.handleMessage(message.text, message.type)
      ),
    ];
  }
  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe());
  }


}
