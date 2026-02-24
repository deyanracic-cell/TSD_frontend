import { Component, OnInit, ViewChild } from '@angular/core';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { StorageService } from '../../services/storage.service';
import { GetDocumentsService } from '../../services/get-documents.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MakeNewTaskService } from '../../services/make-new-task.service';
import { RestService } from '../../../shared/services/rest.service';

@Component({
  selector: 'app-pick-documents',
  templateUrl: './pick-documents.component.html',
  styleUrls: ['./pick-documents.component.css']
})
export class PickDocumentsComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  public load: boolean;
  public documents: Array<Object>;

  constructor(public _storageService: StorageService,
              private _getDocuments: GetDocumentsService,
              private _systemMesService: SystemMessageService,
              private router: Router,
              private route: ActivatedRoute,
              private _makeNewTask: MakeNewTaskService,
              private _restService: RestService
  ) { }

  ngOnInit() {
    // if (this._storageService.pickedPartner) {
    //   this.prepareParams()
    // } else {
    //   this.router.navigate(['contractors'], {relativeTo: this.route.parent})
    // }
  }
  // private prepareParams() {
  //   this.load = true;
  //   this.rbs.setDownloadScreen();
  //   // this._storageService.pickedDocumens = this._storageService.pickedDocumens || [];
  //   // this.getDocumentsList();
  // }
  //
  // // private getDocumentsList() {
  // //   this._getDocuments.get(this._storageService.pickedPartner['code'])
  // //     .subscribe((res: any) => {
  // //     if (!res.error) {
  // //       this.documents = res.docs;
  // //       this.documents.forEach(x => x['normDate'] = this.makeNormalDate(x['date']));
  // //       this.finish()
  // //     } else {
  // //       this.finish(res.mes)
  // //     }
  // //     }, (err: any) => this.finish(err))
  // // }
  //
  //  private finish(mes = '', navigate=null) {
  //   if (mes) {
  //     this._systemMesService.systemErrorMessage = mes
  //   }
  //   this.load = false;
  //   this.rbs.finalScreen();
  //   if (navigate) {
  //     this.router.navigate([navigate], {relativeTo: this.route.parent})
  //   }
  // }
  //
  // public pickDocument(document) {
  //   if (this._storageService.pickedDocumens.length === 0) {
  //     this._storageService.pickedDocumens.push(document)
  //   } else {
  //     for(let i in this._storageService.pickedDocumens) {
  //       let item = this._storageService.pickedDocumens[i];
  //       if (item === document) {
  //         this._storageService.pickedDocumens.splice(parseInt(i),1);
  //       } else if (parseInt(i) === this._storageService.pickedDocumens.length - 1) {
  //         this._storageService.pickedDocumens.push(document)
  //       }
  //     }
  //   }
  // }
  //  public thisDocumentIsChosen(document): boolean {
  //   let res: boolean = false;
  //   let finArr = this._storageService.pickedDocumens.filter(x => x === document);
  //   if (finArr.length > 0) {
  //     res = true
  //   } else {
  //     res = false
  //   }
  //   return res
  // }
  // //Method accepts date in format 2017-01-01T16:20:50 and return as 01.01 16:20
  // private makeNormalDate(date): string {
  //   let newDate = date.split('T')[0];
  //   let newTime = date.split('T')[1];
  //   newDate = newDate.split('-')[2] + '.' + newDate.split('-')[1];
  //   newTime = newTime.slice(0,5);
  //   return (newDate + ' ' + newTime)
  // }
  //
  // public confirmDocuments() {
  //   this.load = true;
  //   this.rbs.setDownloadScreen();
  //   let data = {
  //     'userId': this._restService.auth['id'],
  //     'type': 'shipmentControl',
  //     'docs': []
  //   };
  //   this._storageService.pickedDocumens.forEach(x => data.docs.push({
  //     'type': x['type'],
  //     'guid': x['guid']
  //   }));
  //   this._makeNewTask.get(data).subscribe(
  //     (res: any) => {
  //       if (!res.error) {
  //         this._storageService.taskCreated = res;
  //         this.router.navigate(['task'], {relativeTo: this.route.parent});
  //       } else {
  //         this.finish(res.mes, 'active')
  //       }
  //     }, (err: any) => this.finish(err)
  //   );
  // }
  // public returnBack() {
  //   history.back();
  // }
}
