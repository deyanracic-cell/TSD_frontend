import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DateAdapter } from '@angular/material';
import { AlcoholAcceptanceStore } from '../../helpers/alcohol-acceptance.store';
import { Observable, Subscription } from 'rxjs';
import { fromMobx } from 'app/helpers/from-mobx';
import { Task } from '../../helpers/alcohol-acceptance.models';
import { RequestBlockScreenService } from 'app/modules/shared/services/request-block-screen.service';
import { ComponentHandlers } from 'app/helpers/handlers';
import { TaskStatus } from 'app/models/task-status';
import { IdleService } from 'app/modules/shared/services/idle.service';

@ComponentHandlers()
@Component({
  selector: 'alcohol-acceptance-root',
  templateUrl: './root.component.html',
  styleUrls: ['./root.component.css']
})
export class RootComponent implements OnInit, OnDestroy {

  loading$: Observable<boolean>
  tasks$: Observable<Task[]>
  message$: Observable<{text: string, type: MessageType}>
  subscriptions: Subscription[];
  handleMessage: MessageHandler;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private adapter: DateAdapter<any>,
    private store: AlcoholAcceptanceStore,
    private rbs: RequestBlockScreenService,
    private idle: IdleService,
  ) {
    this.adapter.setLocale('ru');
    this.loading$ = fromMobx(() => store.loading);
    this.tasks$ = fromMobx(() => store.tasks);
    this.message$ = fromMobx(() => store.message);
  }

  ngOnInit() {
    this.subscriptions = [
      this.loading$.subscribe(
        loading => loading ? this.rbs.setDownloadScreen() : this.rbs.finalScreen()
      ),
      this.tasks$.subscribe(tasks => {
        if (tasks && tasks.length) {
          let activeTask = tasks.find(({ status }) => status === TaskStatus.performed);
          if (activeTask) {
            this.store.setActiveTask(activeTask);
            this.router.navigate(['task'], {
              relativeTo: this.route.parent
            });
          }
          else {
            this.router.navigate(['tasks'], {
              relativeTo: this.route.parent, 
              queryParams: {isLoadTask: true}
            });
          }
        }
        else {
          this.router.navigate(['docs'], {relativeTo: this.route.parent});
        }
      }),
      this.message$.subscribe(err => err && this.handleMessage(err.text, err.type))
    ];
    this.store.getTasks();
    this.initIdle();
  }

  initIdle() {
    this.idle.init(60*60).subscribe(() => {
      this.store.setActivePallet(null);
      this.store.clearBox();
      this.initIdle();
    });
  }

  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe());
    this.store.clean();
    this.idle.destroy();
  }

}
