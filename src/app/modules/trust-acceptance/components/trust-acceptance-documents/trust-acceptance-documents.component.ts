import { Component, OnInit, ViewChild } from '@angular/core';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { StorageService } from '../../services/storage.service';
import { GetDocumentsService } from '../../services/get-documents.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MakeNewTaskService } from '../../services/make-new-task.service';
import { RestService } from '../../../shared/services/rest.service';
import { TrustTask } from '../../models/trust_task';

@Component({
  selector: 'app-trust-acceptance-documents',
  templateUrl: './trust-acceptance-documents.component.html',
  styleUrls: ['./trust-acceptance-documents.component.css']
})
export class TrustAcceptanceDocumentsComponent implements OnInit {
  public load: boolean;
  public documents: Array<Object>;
  public filterVal = {
    ttnNum: ''
  };
  public picked_documents: Array<Object> = [];
  public task: TrustTask;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(public _storageService: StorageService,
              private _getDocuments: GetDocumentsService,
              public _systemMesService: SystemMessageService,
              private _router: Router,
              private _route: ActivatedRoute,
              private _makeNewTask: MakeNewTaskService,
              private _restService: RestService
  ) { }

  ngOnInit() {
    this.prepareParams()
  }

  private prepareParams() {
    this.load = true;
    // this.rbs.setDownloadScreen();
    // this._storageService.pickedDocumens = [];
    this.getAcceptanceDocs();
  }

  private getAcceptanceDocs() {
    this._getDocuments.getAcceptanceDocs()
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.documents = res['docs'];
            this.load = false;
            this.rbs.finalScreen()
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => {
          this.finish(err)
        }
      )
  }
  public pickDocument (doc) {
    // let ind = this._storageService.pickedDocumens.indexOf(doc);
    const ind = this.picked_documents.indexOf(doc);
    if (ind > -1) {
      this.picked_documents.splice(ind, 1);
      // this._storageService.pickedDocumens.splice(ind, 1)
    } else {
      this.picked_documents.push(doc);
      // this._storageService.pickedDocumens.push(doc);
    }
  }

  public makeNewTask() {
    const data = {
      'userId': this._restService.auth['id'],
      'type': 'shipmentControl',
      'docs': this.picked_documents.map(x => {
        return {
          type: x['type'],
          guid: x['guid']
        }
      })
    };
    this._makeNewTask.get(data).subscribe(
      (res: any) => {
        if (!res.error) {
          // this._storageService.taskCreated = res;
          this._storageService.createTask(res);
          this._router.navigate(['task'], {relativeTo: this._route.parent});
        } else {
          this.finish(res.mes)
        }
      }, (err: any) => this.finish(err)
    );
  }

  private finish(mes = '') {
    if (mes) {
      this._systemMesService.systemErrorMessage = mes
    }
    this.rbs.finalScreen();
    this.load = false;

  }

  public returnBack() {
    this._router.navigate(['active'], {relativeTo: this._route.parent});
  }

}
