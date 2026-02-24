import { Component, OnInit, ViewChild } from '@angular/core';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { DocumentsService } from '../../../shared/services/documents.service';
import { StorageService } from '../../services/storage.service';
import { ActivatedRoute, Router } from '@angular/router';
import {TrustTask} from "../../models/trust_task";

@Component({
  selector: 'app-active-tasks',
  templateUrl: './active-tasks.component.html',
  styleUrls: ['./active-tasks.component.css']
})
export class ActiveTasksComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  public load: boolean;
  public taskAvailable: Object;
  public task: TrustTask;

  constructor(private _documentsService: DocumentsService,
              private _systemMesService: SystemMessageService,
              private _storageService: StorageService,
              private router: Router,
              private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.prepareParams()
  }

  private prepareParams() {
    this.load = true;
    this.rbs.setDownloadScreen();
    this._storageService.palletBarcode = '';
    this._storageService.createTask();
    // this._storageService.taskCreated = {};
    // this._storageService.tasksAvailable = [];
    this.getTasksById()
  }

  private getTasksById() {
    this._documentsService.getTaskDocumentsList()
      .subscribe(
        (res: any) => {
          if (!res.error) {
            if (res['SHIPMENTCONTROL'] && res['SHIPMENTCONTROL'].tasks && res['SHIPMENTCONTROL'].tasks.length > 0) {
              this.taskAvailable = res['SHIPMENTCONTROL'];
              this.taskAvailable['tasks'].forEach(x => {
                let name = x['name'].split(' ');
                x['nameToDisplay']= name[2] + ' ' + name[3] + ' ' + name[4] + ' ' + name[5];
                if (x['status'] === 'PERFORMED' || x['status'] === 'RECHECK') {
                  // this._storageService.taskCreated = x;
                  this._storageService.createTask(x)
                }
              });
              if (this._storageService.task.status === 'PERFORMED') {
                this.router.navigate(['task'], {relativeTo: this.route.parent})
              } else {
                this.finish()
              }
            } else {
              this.router.navigate(['documents'], {relativeTo: this.route.parent})
            }
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err))
  }
  public chooseTask(task) {
    this._storageService.createTask(task);
    this.router.navigate(['task'], {relativeTo: this.route.parent})
  }

  // public goToChooseContractors() {
  //   this.router.navigate(['contractors'], {relativeTo: this.route.parent})
  // }
  public goToChooseDocuments() {
    this.router.navigate(['documents'], {relativeTo: this.route.parent})
  }

 private finish(mes = '') {
  if (mes) {
    this._systemMesService.systemErrorMessage = mes
  }
  this.load = false;
  this.rbs.finalScreen();
}
  ngAfterViewInit() {
    if (this._systemMesService.systemErrorMessage) {
      setTimeout(() => this._systemMesService.clearMessages(), 3000)
    }
  }

}
