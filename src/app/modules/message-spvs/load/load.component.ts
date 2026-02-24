import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'

import { DocumentsService } from '../../shared/services/documents.service'

import { RequestBlockScreenComponent } from '../../shared/components/request-block-screen/request-block-screen.component'
import { SystemMessageService } from '../../shared/services/system-message.service'

import { TasksStatus } from '../tasks-status.enum'

@Component({
  selector: 'app-load',
  templateUrl: './load.component.html',
  styleUrls: ['./load.component.css']
})
export class LoadComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private docsService: DocumentsService,
    private msgService: SystemMessageService
  ) { }

  ngOnInit() {
    this.loadData()
  }

  private loadData(): void {
    this.rbs.setDownloadScreen();

    this.docsService
        .getTaskDocumentsList()
        .subscribe(
          (res: any) => this.handleLoadDataGoodAnswer(res),
          (err: any) => this.handleLoadDataBadAnswer(err)
        )
  }

  private handleLoadDataGoodAnswer(ans: Object): void {
    if (!this.msgService.isError(ans)) {
      if (ans['MESSAGESPVS'] && ans['MESSAGESPVS'].tasks.length) {
        this.handleTasks(ans['MESSAGESPVS'].tasks);
      } else {
        this.router.navigate(['begin'], {relativeTo: this.route.parent})
      }
    }
    this.rbs.finalScreen()
  }

  private handleTasks(tasks: Array<Object>): void {
    let ind = 0;
    for (const task of tasks) {
      if (task['status'] === TasksStatus.perfomed) {
        this.router.navigate(['scan'], {relativeTo: this.route.parent, fragment: task['guid']});
        break;
      }
      ind++;
    }
    if (ind === tasks.length) {
      this.router.navigate(['begin'], {relativeTo: this.route.parent})
    }
  }

  private handleLoadDataBadAnswer(err: string): void {
    this.msgService.systemErrorMessage = err;
    this.rbs.finalScreen();
  }

}
