import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { TaskStatus } from '../../../../models/task-status';
import { MatDialog } from '@angular/material/dialog';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { WorkWithPalletService } from '../../services/work-with-pallet.service';
import { finalize, map, takeUntil, tap } from 'rxjs/operators';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { BehaviorSubject, Subject, Subscription, timer } from 'rxjs';

@ComponentHandlers()
@Component({
  selector: 'app-work-with-pallet-tasks',
  templateUrl: './work-with-pallet-tasks.component.html',
  styleUrls: ['./work-with-pallet-tasks.component.css']
})
export class WorkWithPalletTasksComponent implements OnInit, OnDestroy {

  private refreshSubscription: Subscription;
  handleMessage: MessageHandler;
  private destroy$ = new Subject();
  tasks$ = new BehaviorSubject([]);
  @ViewChild('cancelDialog')  cancelDialog: TemplateRef<any>;

  constructor(
    private dialog: MatDialog,
    private rbs: RequestBlockScreenService,
    private localService: WorkWithPalletService,
  ) { }

  ngOnInit() {
    this.refreshSubscription = timer(0, 30000)
      .pipe(takeUntil(this.destroy$))
      .subscribe((count) => this.getTasks(count < 1));
  }
  ngOnDestroy(): void {
    this.destroy$.next();
  }

  cancelTask(task: Object): void {
    const dialog = this.dialog.open(this.cancelDialog, {data: task});
    const s = dialog.afterClosed().subscribe(answer => {
      if (answer) {
        this.rbs.setDownloadScreen();
        this.localService.setTaskStatus(task['guid'], TaskStatus.cancel)
          .subscribe(
            () => this.getTasks(),
            err => this.handleMessage(err)
          );
      }
      s.unsubscribe();
    })
  }

  getTasks(loading = true): void {
    if (loading) {
      this.rbs.setDownloadScreen();
    }
    this.localService.getPalletTasks()
      .pipe(
        finalize(() => loading && this.rbs.finalScreen()),
        map(res => {
          const tasks = {};
          const reg = /^(\w-\d\d)-(\d\d\w)-(\d\d)$/i;
          Object.keys(res).forEach(key => {
            if ((key === 'PALLETLIFTING' || key === 'PALLETREMOVING') && res[key]) {
              res[key]['tasks'].forEach(t => {
                let site = t['site'];
                let element = '';
                let place = '';
                const matches = site.match(reg);
                if (matches) {
                  site = matches[1];
                  element = matches[2];
                  place = matches[3];
                }
                const task = {
                  object: t['object'],
                  element: element,
                  place: place,
                  action: res[key]['name'],
                  guid: t['guid'],
                };
                if (tasks[site]) {
                  tasks[site].push(task);
                } else {
                  tasks[site] = [task];
                }
              })
            }
          });
          return Object.keys(tasks).map(site => ({site: site, tasks: tasks[site]}));
        }),
        tap(() => {}, err => this.handleMessage(err))
      ).subscribe(this.tasks$);
  }
}
