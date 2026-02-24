import { Component, ChangeDetectorRef, ViewChild, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { RestService } from '../../shared/services/rest.service';
import { MenuService } from '../../shared/services/menu.service';
import { DefaultService } from '../../shared/services/default.service';
import { UniversalDocService } from '../../shared/services/universal-doc.service';
import { QueryProgressBarComponent } from '../../shared/components/query-progress-bar/query-progress-bar.component';
import { SystemMessageService } from '../../shared/services/system-message.service';
import { BannedList } from '../menu_banned_list'
import { LoginService } from '../../shared/services/login.service';
import { RequestBlockScreenService } from '../../shared/services/request-block-screen.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html'
})
export class MenuComponent implements OnInit {

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  constructor(
    private restService: RestService,
    public  menuService: MenuService,
    private router: Router,
    private defaultService: DefaultService,
    private route: ActivatedRoute,
    private cdRef: ChangeDetectorRef,
    private msgService: SystemMessageService,
    private loginService: LoginService,
    private rbs: RequestBlockScreenService,
  ) {}

  ngOnInit(): void {
    this.fillMenuList();
    this.setTaskLists();
  }

  private handleError(msg: string): void {
    this.msgService.systemErrorMessage = msg;
    this.qpb.hideBar();
  }

  private fillMenuList(): void {
    // this.msgService.clearMessages();

    if (Object.keys(this.restService.auth).length !== 0) {
      if (this.menuService.isExists === false) {
        this.qpb.showBar();

        this.menuService
            .getMenu()
            .subscribe(
              (res: any) => {
                this.menuService.modulesList = res;
                this.handleAnswerGetMenu(res)
              },
              (err: any) => this.handleError(err)
            );
      } else {
        this.isAndroidCheck();
      }
    } else {
      this.router.navigate(['login'], {relativeTo: this.route.root});
    }
  }

  private handleAnswerGetMenu(ans: Object): void {
    if (ans['error'] === false) {
      this.addNewInterfacesToMenuList(ans['data']);
    } else {
      this.handleError(ans['mes']);
    }
  }

  private addNewInterfacesToMenuList(arr: Array<Object>): void {
    /*const closeSession: any = {
      name: 'Закрыть рабочую сессию',
      url: 'close-session?taskTypeId=001',
      taskTypeId: '001',
      typecode: 'CLOSESESSION',
      mes: 'Ok',
      error: false,
      type: 'load',
      class: ''
    };

    arr.push(closeSession);*/

    // Фильтрация списка меню через banned list
    this.menuService.menuList = arr.filter(x => !this.menuIsBanned(x));

    this.isAndroidCheck();
  }

  private menuIsBanned(task) {
    return BannedList.banned_list.indexOf(task['name']) > -1 ||
      BannedList.banned_types.some(type => type === task['typecode']);
  }

  private isAndroidCheck(): void {
    if (this.menuService.isAndroidCheck() && this.menuService.alternativeUsage) {
      this.router.navigate(['alternative'], {relativeTo: this.route.parent}).then(
        () => {
          this.qpb.hideBar();
        }
      );
    } else {
      this.qpb.hideBar();
    }
  }

  openMenuItem(typecode: string, name: string) {
    this.menuService.lastTypecode = typecode.toUpperCase();

    if (UniversalDocService.isDesignedForDefault(typecode.toUpperCase())) {
      this.defaultService.tasktype = typecode.toUpperCase();
      this.router
          .navigate(['default'])
          .then(
            (res: any) => {
              try {
                window['Android'].executeMethod('setActionBarTitle', '', name, '');
              } catch (e) { }
            }
          );
    } else {
      this.router
          .navigate([typecode.toLowerCase()], { relativeTo: this.route.root})
          .then(
            (res: any) => {
              try {
                window['Android'].executeMethod('setActionBarTitle', '', name, '');
              } catch (e) { }
            })
          .catch(
            (err: any) => console.error(err)
          );
    }
  }

  closeSession(): void {
    if (!this.restService.auth['isMerch']) {
      this.rbs.setDownloadScreen();
      this.loginService.endSession()
        .pipe(finalize(() => this.rbs.finalScreen()))
        .subscribe(
          res => {
            this.restService.clearAuth();
            this.router.navigate(['login'], {relativeTo: this.route.root});
          },
          err => this.handleError(err)
        )
    } else {
      this.router.navigate(['merchandiser/logout'], {relativeTo: this.route.root});
    }
  }

  private setTaskLists(): void {
    const taskTypes: any = [];

    taskTypes.push({
      'url': '#/menu',
      'pathUrl': '/menu',
      'name': 'Список заданий',
      'type': 'load',
      'class': ''
    });

    taskTypes.push({
      'url': '#/buyerinfo',
      'pathUrl': '/buyerinfo',
      'name': 'Цена товара',
      'type': 'load',
      'class': ''
    });

    const menuItems: any = {
      'urls': taskTypes,
      'user': {
        'fio': this.restService.auth.fio
      },
      'current_iface': {
        'name': 'Список заданий'
      }
    };

    try {
      window['Android'].executeMethod('setMenuItems', '', JSON.stringify(menuItems), '');
    } catch (e) {
    }
  }

  swipe(event: any): void {
    this.menuService.alternativeUsage = true;
    this.router.navigate(['alternative'], {relativeTo: this.route.parent});
  }
}
