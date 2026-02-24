import { 
  Component, OnInit, ViewChild, OnDestroy,
  ViewContainerRef, ComponentRef, ComponentFactoryResolver,
  Type 
} from '@angular/core';
import { RecheckBoxStore } from '../../services/recheck-box.store';
import { RequestBlockScreenService } from 'app/modules/shared/services/request-block-screen.service';
import { Observable, Subscription } from 'rxjs';
import { BoxComponent } from '../box/box.component';
import { ComponentHandlers } from 'app/helpers/handlers';
import { fromMobx } from 'app/helpers/from-mobx';

@ComponentHandlers()
@Component({
  selector: 'app-root',
  templateUrl: './root.component.html',
  styleUrls: ['./root.component.css']
})
export class RootComponent implements OnInit, OnDestroy {

  loading$: Observable<boolean>
  message$: Observable<{text: string, type: MessageType}>
  subscriptions: Subscription[]
  handleMessage: MessageHandler

  @ViewChild('componentContainer', {read: ViewContainerRef}) viewContainer: ViewContainerRef;
  private _componentRef: ComponentRef<any>;
  private _instance: any;
  private historyScreen: Type<any>[] = [];

  constructor(
    private store: RecheckBoxStore,
    private rbs: RequestBlockScreenService,
    public viewContainerRef: ViewContainerRef,
    private resolver: ComponentFactoryResolver,
  ) {
    this.loading$ = fromMobx(() => store.loading);
    this.message$ = fromMobx(() => store.message);
   }

  ngOnInit() {
    this.initScreen(BoxComponent);
    this.subscriptions = [
      this.loading$.subscribe(
        loading => loading ? this.rbs.setDownloadScreen() : this.rbs.finalScreen()
      ),
      this.message$.subscribe(err => err && this.handleMessage(err.text, err.type)),
    ]
  }

  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe())
    this.destroy()
  }

  initScreen(screen: Type<any>) {
    const factory = this.resolver.resolveComponentFactory(screen)
    this.destroy()
    this._componentRef = this.viewContainer.createComponent(factory, null, this.viewContainer.injector)
    this._instance = this._componentRef.instance;
    this._instance["setScreen"] = (_screen: Type<any>) => {
      this.initScreen(_screen)
      this.historyScreen.push(screen)
    }
    this._instance["goBack"] = () => {
      const screen: Type<any> = this.historyScreen.pop()
      screen && this.initScreen(screen)
    }
  }

  destroy() {
    this._componentRef && this._componentRef.destroy();
    this.viewContainer && this.viewContainer.remove(0);
  }

}
