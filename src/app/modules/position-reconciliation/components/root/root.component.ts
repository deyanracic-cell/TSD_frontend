import {
  Component, OnInit, ViewChild, OnDestroy,
  ViewContainerRef, ComponentRef, ComponentFactoryResolver,
  Type
} from '@angular/core';
import { RequestBlockScreenService } from 'app/modules/shared/services/request-block-screen.service';
import { Observable, Subscription } from 'rxjs';
import { ComponentHandlers } from 'app/helpers/handlers';
import { fromMobx } from 'app/helpers/from-mobx';
import { PositionReconcliationStore } from '../../services/store';
import { TaskComponent } from '../task/task.component';
import { FirstComponent } from '../first/first.component';
import { Task } from '../../models/task.model';
import { PositionReconcliationService } from '../../services/local.service';
import { IdleService } from 'app/modules/shared/services/idle.service';
import { TaskStatus } from 'app/models/task-status';

@ComponentHandlers()
@Component({
  selector: 'app-position-reconciliation-root',
  templateUrl: './root.component.html',
  styleUrls: ['./root.component.css']
})
export class RootComponent implements OnInit, OnDestroy {

  loading$: Observable<boolean>
  message$: Observable<{text: string, type: MessageType}>
  activeTask$: Observable<Task>
  activeTask: Task
  subscriptions: Subscription[]
  handleMessage: MessageHandler

  @ViewChild('componentContainer', {read: ViewContainerRef}) viewContainer: ViewContainerRef
  private _componentRef: ComponentRef<any>;
  private _instance: any;
  private historyScreen: Type<any>[] = [];

  constructor(
    private store: PositionReconcliationStore,
    private localService: PositionReconcliationService,
    private rbs: RequestBlockScreenService,
    public viewContainerRef: ViewContainerRef,
    private resolver: ComponentFactoryResolver,
    private idle: IdleService,
  ) {
    this.loading$ = fromMobx(() => store.loading)
    this.message$ = fromMobx(() => store.message)
    this.activeTask$ = fromMobx(() => store.activeTask)
  }

  ngOnInit() {
    this.localService.getGuidTask().subscribe(guid => guid && this.store.getOrCreateTask(guid))
    this.activeTask$.subscribe(activeTask => {
      if (activeTask && !this.activeTask) {
        this.initScreen(TaskComponent)
        this.initIdle()
      } else if (!activeTask) {
        this.initScreen(FirstComponent)
        if (this.store.intervalGetStatudERP) {
          clearInterval(this.store.intervalGetStatudERP)
          this.store.intervalGetStatudERP = null
        }
      }
      if (activeTask && activeTask.status === TaskStatus.performed && !activeTask.isProcecced()) {
        this.store.checkStatusERP()
      }
      this.activeTask = activeTask
    })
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
    if (this.store.intervalGetStatudERP) {
      clearInterval(this.store.intervalGetStatudERP)
      this.store.intervalGetStatudERP = null
    }
  }

  initIdle() {
    this.idle.init(
      60 * 60 * 2
    ).subscribe(() => {
      if (this.store.intervalGetStatudERP) {
        clearInterval(this.store.intervalGetStatudERP)
        this.store.setFlagUpdate(true)
      }
      if(this.activeTask && this.activeTask.status === TaskStatus.performed) {
        this.initIdle();
      }
    })
  }

  pushScreen = (oldScreen: Type<any>, newScreen: Type<any>) => {
    this.initScreen(newScreen)
    this.historyScreen.push(oldScreen)
  }

  popScreen = () => {
    const screen: Type<any> = this.historyScreen.pop()
    screen && this.initScreen(screen)
  }

  initScreen(screen: Type<any>) {
    const factory = this.resolver.resolveComponentFactory(screen)
    this.destroy()
    this._componentRef = this.viewContainer.createComponent(factory, null, this.viewContainer.injector)
    this._instance = this._componentRef.instance;
    this._instance["setScreen"] = (_screen: Type<any>) => this.pushScreen(screen, _screen)
    this._instance["goBack"] = this.popScreen
  }

  destroy() {
    this._componentRef && this._componentRef.destroy()
    this.viewContainer && this.viewContainer.remove(0)
  }

}
