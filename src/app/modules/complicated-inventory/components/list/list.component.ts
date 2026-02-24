import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'

import { ComplicatedInventoryService } from '../../services/complicated-inventory.service'
import { SystemMessageService } from '../../../shared/services/system-message.service'
import { DocumentsService } from '../../../shared/services/documents.service'
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component'

import { Wares } from '../../classes/wares'

import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component'
import { Tasks } from '../../enums/tasks.enum';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css']
})
export class ListComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(AreYouSureComponent)
  aus: AreYouSureComponent;

  public taskTypes: any;

  constructor(
    public localService: ComplicatedInventoryService,
    private msgService: SystemMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private docsService: DocumentsService
  ) { }

  ngOnInit() {
    if (!this.localService.taskPalletActive) {
      this.router.navigate(['load-tasks'], {relativeTo: this.route.parent})
    } else {
      this.taskTypes = Tasks;
    }
  }

  public handleAreUSureToDelete(wares) {
    const textMessage = 'Вы уверенны, что хотите удалить позицию?';
    const modificator = 'ConfirmDelete';
    this.aus.open('', textMessage, '', modificator, wares)
  }

  tryToCompleteTask(): void {
    this.aus.open('', 'Вы уверены, что хотите завершить?', '', 'complete-task')
  }

  handleAreYouSureResponse(event: any): void {
    switch (event.modificator) {
      case 'complete-task':
        if (event.value === true) {
          this.completeTask()
        }
        return;
      case 'ConfirmDelete':
        if (event.value === true) {
          this.removeWares(event['item'])
        }
        return;
      default:
        this.msgService.systemErrorMessage = 'Неизвестный тип подтверждения';
        return;
    }
  }

  private completeTask(): void {
    this.rbs.setDownloadScreen();

    this.docsService
        .changeTaskStatusToNext(this.localService.guid)
        .subscribe(
          (res: any) => this.handleCompleteTaskGoodAnswer(res),
          (err: any) => this.finish(err),
          () => this.rbs.finalScreen()
        )
  }

  public removeWares(wares) {
    this.rbs.setDownloadScreen();
    let data = {
      "taskId": this.localService.guidForWares,
      "waresId": wares['code']
    };
    this.localService.deleteFromPallet(data)
      .subscribe(
        (res: any) => {
          if (!res['error']) {
            this.success('Товар успешно удален');
            this.getWaresList()
          } else {
            this.finish(res['mes'])
          }
        }, (err: any) => {
          this.finish(err)
        });
  }

  private handleCompleteTaskGoodAnswer(ans: Object): void {
    if (!this.msgService.isError(ans)) {
      this.router.navigate(['load-tasks'], {relativeTo: this.route.parent})
    }
  }

  routeToScanner(): void {
    // localStorage.clear();
    this.router.navigate(['scanner'], {relativeTo: this.route.parent})
  }

  private finish(mes='') {
    if (mes) {
      this.msgService.systemErrorMessage = mes
    }
    this.rbs.finalScreen();
  }

  private success(mes ='') {
    if (mes) {
      this.msgService.systemSuccessMessage = mes
    }
    this.rbs.finalScreen();
  }

  private getWaresList(): void {
    this.localService
        .getDocData()
        .subscribe(
          (res: any) => this.handleGetWaresListGoodAnswer(res),
          (err: any) => this.finish(err),
          () => this.rbs.finalScreen()
        )
  }

  private handleGetWaresListGoodAnswer(ans: Object): void {
    if (!this.msgService.isError(ans)) {
      let waresAr = [];
      for (const row of ans['rows']) {
        const waresEl: Wares = new Wares(
          row['wares']['name'],
          row['quantity'],
          row['wares']['code'],
          row['unit'],
          null,
          row['wares']['code'],
          row['visible'],
          row['wares']['compoundAlcohol'] || false
        );
        waresAr.push(waresEl)
      }
      this.localService.waresList = waresAr;
      this.success();
    } else {
      this.finish(ans['mes'])
    }
  }

  ngOnDestroy() {
    this.msgService.clearMessages()
  }

}
