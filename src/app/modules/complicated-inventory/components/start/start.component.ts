import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'

import { DocumentsService } from '../../../shared/services/documents.service'
import { ComplicatedInventoryService } from '../../services/complicated-inventory.service'

import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component'
import { SystemMessageService } from '../../../shared/services/system-message.service'

import { Tasks } from '../../enums/tasks.enum'
import { Site } from '../../classes/site'

@Component({
  selector: 'app-start',
  templateUrl: './start.component.html',
  styleUrls: ['./start.component.css']
})
export class StartComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  tasks: Object;

  public allTasks: Object;
  private attemps: number = 0;
  // inventories: Array<Object>;
  // controlInventories: Array<Object>;
  // controlSPVS: Array <Object>;

  constructor(
    private docsService: DocumentsService,
    private router: Router,
    private route: ActivatedRoute,
    private localService: ComplicatedInventoryService,
    private msgService: SystemMessageService
  ) { }

  ngOnInit() {
    this.allTasks = {
      'inventories': [],
      'controlInventories': [],
      'controlSPVS': [],
      'inventoryAlco': [],
      'inventoryOfMarkedGoods': []
    };
    if (this.localService.tasks) {
      this.tasks = {};
      this.handleFragmentData()
    } else {
      this.router.navigate(['load-tasks'], {relativeTo: this.route.parent})
    }
    // this.inventories = [];
    // this.controlInventories = [];

    // this.route
    //     .fragment
    //     .subscribe(
    //       (res: any) => this.handleFragmentData(res),
    //       (err: any) => console.error(err)
    //     )
  }

  private handleFragmentData(data: string = ''): void {
      // this.tasks = JSON.parse(data);
      this.tasks = this.localService.tasks;
      if (this.tasks) {
        this.allTasks['inventories'] = this.tasks[Tasks.inventory] ? this.tasks[Tasks.inventory].tasks : [];
        this.allTasks['controlInventories'] = this.tasks[Tasks.inventoryControl] ? this.tasks[Tasks.inventoryControl].tasks : [];
        this.allTasks['controlSPVS'] = this.tasks[Tasks.inventorySPVS] ? this.tasks[Tasks.inventorySPVS].tasks : [];
        this.allTasks['inventoryAlco'] = this.tasks[Tasks.inventoryAlco] ? this.tasks[Tasks.inventoryAlco].tasks : [];
        this.allTasks['inventoryOfMarkedGoods'] = this.tasks[Tasks.inventoryOfMarkedGoods] ? this.tasks[Tasks.inventoryOfMarkedGoods].tasks : [];
      }
  }

  handleStartBtnClick(type: string): void {
    this.rbs.setDownloadScreen();
    this.localService.typecode = type.toUpperCase();
    if (this.tasks[type] && this.tasks[type]['tasks'].length) {
      this.tryToRunTask(type)
    } else {
      this.msgService.systemErrorMessage = 'Нет доступных заданий';
      this.rbs.finalScreen();
    }

    // this.runTask(type)
  }

  private tryToRunTask(type): void {
    // const idx: number = Math.round( Math.random() * (this.tasks[type]['tasks'].length - 1) );
    // Всегда выбираем первое задание, а не рендомное
    const idx: number = 0;
    const guid: string = this.tasks[type]['tasks'][idx]['guid'];
    this.docsService
        .changeTaskStatusToNext(guid)
        .subscribe(
          (res: any) => this.handleTryToRunTaskGoodAnswer(res, type, guid),
          (err: any) => {
            if (this.attemps == 1) {
              this.handleTryToRunTaskBadAnswer(err)
            } else {
              this.getTasks()
            }
          },
          () => this.rbs.finalScreen()
        )
  }

  private handleTryToRunTaskGoodAnswer(ans: Object, type: string, guid: string): void {
    if (!this.msgService.isError(ans)) {
      this.runTaskByGUID(guid, type)
    }
  }

  private handleTryToRunTaskBadAnswer(err: any): void {
    this.msgService.systemErrorMessage = err
  }

  // private runTask(type: string, idx: number): void {
  //   this.runTaskByGUID(this.tasks[type]['tasks'][idx]['guid'])
  // }

  private runTaskByGUID(guid: string, type): void {
    this.docsService
        .getTaskDocument(guid)
        .subscribe(
          (res: any) => this.handleRunTaskGoodAnswer(res, type),
          (err: any) => this.handleRunTaskBadAnswer(err)
        )
  }

  private handleRunTaskGoodAnswer(ans: Object, type): void {
    this.rbs.finalScreen();

    if (!this.msgService.isError(ans)) {
      this.localService.guid = ans['guid'];

      const guid: string = this.getGuidForWares(ans['docs']);

      if (guid !== null) {
        this.localService.guidForWares = guid;
        const obj: Object = ans['object'];
        this.localService.site = new Site(obj['position'], obj['positionBarcode'], obj['palletBarcode']);
        this.localService.taskPalletActive = obj;
        this.localService.taskPalletActive['taskType'] = type;
        this.router.navigate(['site-and-pallet'], {relativeTo: this.route.parent})
      } else {
        this.msgService.systemErrorMessage = 'Не найден guid для работы с товарами'
      }
    }
  }

  private getGuidForWares(docs: Array<Object>): string {
    for (const doc of docs) {
      if (doc['type'] === Tasks.recalculation) {
        return doc['guid']
      }
    }

    return null
  }

  private handleRunTaskBadAnswer(ans: Object): void {
    this.rbs.finalScreen();

    this.msgService.systemErrorMessage = `Статус: ${ans['status']} -> Описание: ${ans['statusText']} -> URL: ${ans['url']}`
  }
  private getTasks() {
    this.docsService
      .getTaskDocumentsList()
      .subscribe(
        (res: any) => {
          this.attemps = 1;
          this.localService.tasks = res;
          this.handleFragmentData()
        },
        (err: any) => this.msgService.systemErrorMessage = 'Не удалось повторно загрузить список заданий'
      )
  }
}
