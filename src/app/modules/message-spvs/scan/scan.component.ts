import {Component, OnInit, ViewChild} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'

import { SystemMessageService } from '../../shared/services/system-message.service'
import { DocumentsService } from '../../shared/services/documents.service'
import { RequestBlockScreenComponent } from '../../shared/components/request-block-screen/request-block-screen.component';

@Component({
  selector: 'app-scan',
  templateUrl: './scan.component.html',
  styleUrls: ['./scan.component.css']
})
export class ScanComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;


  site: Object;
  private _guid: string;
  public showActionButton :boolean;
  public messageText: string;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private msgService: SystemMessageService,
    private docsService: DocumentsService,
  ) { }

  ngOnInit() {
    this._guid = '';
    this.messageText = '';
    this.site = {};
    this.showActionButton = true;

    this.route
        .fragment
        .subscribe(
          (res: any) => this.loadTaskData(res),
          (err: any) => this.handleErrorGetRouteData(err)
        )
  }

   private loadTaskData(guid): void {
    const taskGuid = guid;
    this.docsService
        .getTaskDocument(taskGuid)
        .subscribe(
          (res: any) => this.handleRouteData(res),
          (err: any) => this.msgService.systemErrorMessage = err
        )
  }

  private handleRouteData(ans): void {
    const ansObj = ans;
    if (ansObj['object']) {
      if (ansObj['object'] && ansObj['object']['palletBarcode']) {
        this.messageText = 'отсканируйте ШК паллеты:  ' + ansObj['object']['palletBarcode'] + ' на месте: ' + ansObj['object']['position'];
      } else {
        this.messageText = 'отсканируйте ШК местоположения: ' + ansObj['object']['position'];
      }
      this.messageText = ansObj['status'] === 'PERFORMED' ? 'Для завершения задания ' + this.messageText : 'Для начала задания ' + this.messageText;
      this.site = ansObj;
      this.showActionButton = this.site['status'] === 'WAIT';
      this._guid = ansObj['guid'];
    }
  }

  private handleError(err: string): void {
    this.rbs.finalScreen();
    this.msgService.systemErrorMessage = err
  }

  private handleErrorGetRouteData(err: string): void {
    this.msgService.systemErrorMessage = err
  }

  handleFind(event: Object): void {
    this.rbs.setDownloadScreen();
    if (event['value'] === this.site['object']['palletBarcode'] || this.site['object']['positionBarcode']) {
      this.nextDocStatus()
    } else {
      this.rbs.finalScreen();
      this.msgService.systemErrorMessage = 'Не верный тип ШК'
    }
  }

  onScan(value) {
    this.handleFind({value})
  }

  private nextDocStatus(): void {
    this.docsService
        .changeTaskStatusToNext(this._guid)
        .subscribe(
          (res: any) => this.handleNextDocStatus(res),
          (err: any) => this.handleError(err)
        )
  }

  private handleNextDocStatus(ans: Object): void {
    if (!this.msgService.isError(ans)) {
      this.rbs.finalScreen();
      this.msgService.systemSuccessMessage = 'Задание отмечено для работы';
      this.router.navigate(['load'], {relativeTo: this.route.parent})
    }
  }
  public changeTaskStatus(status) {
    this.showActionButton = false;
  }

}
