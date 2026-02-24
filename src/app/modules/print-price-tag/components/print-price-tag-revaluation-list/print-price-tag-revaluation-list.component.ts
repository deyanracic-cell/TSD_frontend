import {Component, OnInit, ViewChild} from '@angular/core';
import {PrintPriceTagService} from '../../services/print-price-tag.service';
import {MatDialog} from '@angular/material';
import {IAction} from '../../models/action';
import {SelectionModel} from '@angular/cdk/collections';
import {PrintPriceTagStoreService} from '../../stores/print-price-tag-store.service';
import {catchError, filter, finalize, map, switchMap, tap} from 'rxjs/operators';
import {PrintPriceTagFilterDirectionComponent} from './filters/print-price-tag-filter-direction/print-price-tag-filter-direction.component';
import {PrintPriceTagFilterSegmentComponent} from './filters/print-price-tag-filter-segment/print-price-tag-filter-segment.component';
import {PrintPriceTagFilterSiteComponent} from './filters/print-price-tag-filter-site/print-price-tag-filter-site.component';
import {PrintPriceTagFilterDateComponent} from './filters/print-price-tag-filter-date/print-price-tag-filter-date.component'
import {PrintPriceTagTemplateComponent} from '../print-price-tag-template/print-price-tag-template.component';
import {SystemMessageService} from '../../../shared/services/system-message.service';
import {ActivatedRoute, Router} from '@angular/router';
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";
import {EMPTY, forkJoin, Observable, of} from "rxjs";
import {DatePromo, ISite} from "../../models/filters";
import * as _ from 'lodash';
import {AlertComponent} from "../../../shared/components/popup/alert/alert.component";
import {IResponse} from "../../models/response";
import {getReprintTypeTitle, ReprintTypes} from "../../models/print";
import {IHttpTemplateTask, ITemplate, ITemplateTask} from "../../models/template";
import {PrinterModalComponent} from "../../../shared/components/printer-modal/printer-modal.component";
import {IHttpPrinter} from "../../models/printer";
import {MatCheckboxChange} from "@angular/material/checkbox";

@Component({
  selector: 'app-print-price-tag-revaluation-list',
  templateUrl: './print-price-tag-revaluation-list.component.html',
  styleUrls: ['./print-price-tag-revaluation-list.component.scss']
})
export class PrintPriceTagRevaluationListComponent implements OnInit {
  filterByPrinted = [
    {en: 'all', ru: 'ВСЕ'},
    {en: 'printed', ru: 'РАСПЕЧАТАНО'},
    {en: 'notPrinted', ru: 'НЕ РАСПАЧАТАНО'}
  ];

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  actions: IAction[] = [];
  findTemplate = [];
  selection = new SelectionModel<IAction>(true, []);
  reprintTypes = Object.values(ReprintTypes);
  templateTask: ITemplateTask[] = [];
  printerInfo = {name: '', guid: '', mobile: false};

  constructor(
    private service: PrintPriceTagService,
    private dialog: MatDialog,
    public store: PrintPriceTagStoreService,
    private sms: SystemMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private activateRoute: ActivatedRoute,
  ) {
    activateRoute.params.subscribe(params => {
      this.store.futuretasks = params['type'] === 'promo';
    });
  }

  ngOnInit() {
    this.rbs.setDownloadScreen();
    this.store.reprintType = ReprintTypes.printAll;

    if (this.store.futuretasks) {
      this.getActionNewLogic();
    } else {
      this.getActionOldLogic();
    }
  }

  // Старая логика загрузки действий
  private getActionOldLogic() {
    this.service.GetActions(
      this.store.getUserId(),
      this.store.futuretasks,
      this.store.getSelectedDirections().length ? this.store.getSelectedDirections().map(d => d.directionCode) : [],
      this.store.getSelectedSegments().length ? this.store.getSelectedSegments().map(s => s.segmentCode) : [],
      this.store.getSelectedSites().length ? this.store.getSelectedSites().map(s => s.siteBarcode) : [],
    ).subscribe(
      res => {
        this.actions = res.actions;
        this.store.actions = res.actions;
        this.store.defaultActions = res.actions;
        // if (this.store.useMobilePrinter && this.store.userSelectedPrinter) {
        //   this.actions.forEach(row => this.selection.select(row));
        // }
        this.rbs.finalScreen();
      },
      error => {
        this.rbs.finalScreen();
        this.sms.systemErrorMessage = error.message;
      }
    );
  }

  // Новая логика загрузки действий
  private getActionNewLogic() {
    this.service.GetActions(
      this.store.getUserId(),
      this.store.futuretasks,
      this.store.getSelectedDirections().length ? this.store.getSelectedDirections().map(d => d.directionCode) : [],
      this.store.getSelectedSegments().length ? this.store.getSelectedSegments().map(s => s.segmentCode) : [],
      this.store.getSelectedSites().length ? this.store.getSelectedSites().map(s => s.siteBarcode) : [],
    ).pipe(
      switchMap(res => {
        this.actions = res.actions;
        this.store.actions = res.actions;
        this.store.defaultActions = res.actions;

        if (this.actions.length === 0) {
          this.sms.systemErrorMessage = "Нет активных action";
          return EMPTY;
        }

        return forkJoin({
          templates: this.service.GetTemplates(),
          actionsWithTasks: forkJoin(
            this.actions.map((action: IAction) =>
              this.service.GetTemplatesByTasks({
                userid: this.store.getUserId(),
                tasks: action.tasks
              }, this.store.futuretasks).pipe(
                map((res: IHttpTemplateTask) => ({
                  action,
                  taskTemplates: res ? res.tasks : []
                }))
              )
            )
          )
        });
      }),
      map(({ templates, actionsWithTasks }) => {
        const allTemplates = this.store.fetchTemplates(templates.templates);
        this.findTemplate = [];
        actionsWithTasks.forEach(({ action, taskTemplates }) => {
          this.templateTask = taskTemplates;
          const templateGuids = new Set<string>();

          taskTemplates.forEach((task: ITemplateTask) => {
            task.templates.forEach(template => {
              templateGuids.add(template.template);
            });
          });

          const matchedTemplates = allTemplates.filter((temp: ITemplate) => templateGuids.has(temp.guid));
          action.templates = matchedTemplates;
        });
        return this.actions;
      }),
      catchError(err => {
        this.sms.systemErrorMessage = err.message;
        return EMPTY;
      }),
      finalize(() => this.rbs.finalScreen())
    ).subscribe((actions: IAction[]) => {
      // if (this.store.useMobilePrinter && this.store.userSelectedPrinter) {
      //   actions.forEach(row => this.selection.select(row));
      // }
    });
  }

  openDirectionFilterModal() {
    this.rbs.setDownloadScreen();
    this.service.GetFilters(
      this.store.getUserId(),
      this.store.futuretasks
    ).pipe(
      switchMap(res => {
        this.store.ActionFilters = {...res.filters, date: []};
        this.rbs.finalScreen();

        const dialogRef = this.dialog.open(PrintPriceTagFilterDirectionComponent, {
          minWidth: '90vw',
          height: 'auto',
          panelClass: 'custom-dialog-container',
          data: this.store.ActionFilters.direction.filter(d => d.selected)
        });

        return dialogRef.afterClosed();
      }),
      filter(ans => !!ans),
      tap(() => this.rbs.setDownloadScreen()),
      switchMap(() => this.service.GetActions(
        this.store.getUserId(),
        this.store.futuretasks,
        this.store.getSelectedDirections().map(d => d.directionCode),
        this.store.getSelectedSegments().map(s => s.segmentCode),
        this.store.getSelectedSites().map(s => s.siteBarcode)
      ))
    ).subscribe(res => {
      this.actions = res.actions;
      this.store.actions = res.actions;
      this.store.defaultActions = res.actions;
      this.selection.clear();
      if (this.store.useMobilePrinter && this.store.userSelectedPrinter) {
        this.actions.forEach(row => this.selection.select(row));
      }
      this.rbs.finalScreen();
    });
  }

  openDateFilterModal() {
    let date = this.store.defaultActions.map((dateItem): DatePromo => {
        let selected = false;
        if (this.store.ActionFilters.date.length !== 0) {
          const found = this.store.ActionFilters.date.find(dateItemFilter => dateItem.date === dateItemFilter.date);
          selected = found ? found.selected : false;
        }
        return new DatePromo(dateItem.date, selected);
      }
    );

    date = _.uniqWith(date, (arrVal, othVal) => arrVal.date.split('T')[0] === othVal.date.split('T')[0]);
    date = date.sort((dateOne, dateTwo) => {
        const dateA = new Date(dateOne.date).getTime();
        const dateB = new Date(dateTwo.date).getTime();
        return dateA - dateB;
      }
    );

    this.store.ActionFilters = {...this.store.ActionFilters, date: date};

    const dialogRef = this.dialog.open(PrintPriceTagFilterDateComponent, {
      minWidth: '90vw',
      height: 'auto',
      panelClass: 'custom-dialog-container',
      data: date.filter(d => d.selected)
    });

    this.selection.clear();
    this.rbs.finalScreen();

    dialogRef.afterClosed().subscribe(() => {
      this.actions = this.store.actions;
      // if (this.store.useMobilePrinter && this.store.userSelectedPrinter) {
      //   this.actions.forEach(row => this.selection.select(row));
      // }
    });
  }

  openSegmentFilterModal() {
    this.rbs.setDownloadScreen();
    this.service.GetFilters(
      this.store.getUserId(),
      this.store.futuretasks,
      this.store.getSelectedDirections().length ? this.store.getSelectedDirections().map(d => d.directionCode) : []
    ).pipe(
      switchMap(res => {
        this.store.ActionFilters = {...res.filters, date: []};
        this.rbs.finalScreen();
        const dialogRef = this.dialog.open(PrintPriceTagFilterSegmentComponent, {
          minWidth: '90vw',
          height: 'auto',
          panelClass: 'custom-dialog-container',
          data: this.store.ActionFilters.segment.filter(s => s.selected)
        });
        return dialogRef.afterClosed();
      }),
      filter(ans => !!ans),
      tap(() => this.rbs.setDownloadScreen()),
      switchMap(() => this.service.GetActions(
        this.store.getUserId(),
        this.store.futuretasks,
        this.store.getSelectedDirections().map(d => d.directionCode),
        this.store.getSelectedSegments().map(s => s.segmentCode),
        this.store.getSelectedSites().map(s => s.siteBarcode)
      ))
    ).subscribe(res => {
      this.actions = res.actions;
      this.store.actions = res.actions;
      this.store.defaultActions = res.actions;
      this.selection.clear();
      // if (this.store.useMobilePrinter && this.store.userSelectedPrinter) {
      //   this.actions.forEach(row => this.selection.select(row));
      // }
      this.rbs.finalScreen();
    });
  }

  openSiteFilterModal() {
    this.rbs.setDownloadScreen();
    this.service.GetFilters(
      this.store.getUserId(),
      this.store.futuretasks,
      this.store.getSelectedDirections().length ? this.store.getSelectedDirections().map(d => d.directionCode) : [],
      this.store.getSelectedSegments().length ? this.store.getSelectedSegments().map(s => s.segmentCode) : []
    ).pipe(
      switchMap(res => {
        this.store.ActionFilters = {...res.filters, date: []};
        this.rbs.finalScreen();

        const dialogRef = this.dialog.open(PrintPriceTagFilterSiteComponent, {
          minWidth: '90vw',
          height: 'auto',
          panelClass: 'custom-dialog-container',
          data: new SelectionModel<ISite>(true, this.store.getSelectedSites())
        });

        return dialogRef.afterClosed();
      }),
      filter(ans => !!ans),
      tap(() => this.rbs.setDownloadScreen()),
      switchMap(() => this.service.GetActions(
        this.store.getUserId(),
        this.store.futuretasks,
        this.store.getSelectedDirections().map(d => d.directionCode),
        this.store.getSelectedSegments().map(s => s.segmentCode),
        this.store.getSelectedSites().map(s => s.siteBarcode)
      ))
    ).subscribe(res => {
      this.actions = res.actions;
      this.store.actions = res.actions;
      this.store.defaultActions = res.actions;
      this.selection.clear();
      // if (this.store.useMobilePrinter && this.store.userSelectedPrinter) {
      //   this.actions.forEach(row => this.selection.select(row));
      // }
      this.rbs.finalScreen();
    });
  }

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.actions.length;
    return numSelected === numRows;
  }

  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.actions.forEach(row => this.selection.select(row));
  }

  openTemplateModal() {
    if (this.selection.selected.length === 0) return;

    if (this.store.futuretasks) {
      this.openTemplateModalNewLogic();
    } else {
      this.openTemplateModalOldLogic();
    }
  }

  private openTemplateModalOldLogic() {
    this.rbs.setDownloadScreen();
    forkJoin([
      this.service.GetTemplates(),
      this.service.GetTemplatesByTasks({
        userid: this.store.getUserId(),
        tasks: this.selection.selected[0].tasks
      }, this.store.futuretasks)
    ]).pipe(
      tap(() => this.rbs.finalScreen()),
      switchMap(([templatesRes, tasksRes]) => {
        const dialogRef = this.dialog.open(PrintPriceTagTemplateComponent, {
          data: {
            action: this.selection.selected[0],
            all: true,
            templates: {
              templateGroup: templatesRes.templates,
              settedTemplates: tasksRes.tasks
            }
          },
          minWidth: '100vw'
        });
        return dialogRef.afterClosed();
      }),
      filter(res => !!res),
      tap(() => this.rbs.setDownloadScreen()),
      switchMap((res: { templates: { guid: string, quantity: number }[], action: 'attach' | 'detach' }) => {
        switch (res.action) {
          case 'attach':
            return this.service.AttachTemplates({
              userid: this.store.getUserId(),
              tasks: this.selection.selected[0].tasks.map(task => ({
                guid: task,
                templates: res.templates.map(t => ({
                  template: t.guid,
                  quantity: 1
                }))
              }))
            }, this.store.futuretasks);
          case 'detach':
            return this.service.DetachTemplates({
              userid: this.store.getUserId(),
              tasks: this.selection.selected[0].tasks,
              templates: []
            }, this.store.futuretasks);
        }
      }),
      finalize(() => this.rbs.finalScreen())
    ).subscribe(
      () => {},
      error => {
        this.sms.systemErrorMessage = error.message || error;
      }
    );
  }

  private openTemplateModalNewLogic() {
    this.rbs.setDownloadScreen();

    this.service.GetTemplates().pipe(
      switchMap(templatesResponse => {
        const allTasks = this.selection.selected.reduce((acc, action) => [...acc, ...action.tasks], []);
        return this.service.GetTemplatesByTasks({
          userid: this.store.getUserId(),
          tasks: allTasks
        }, this.store.futuretasks).pipe(
          map(tasksResponse => ({
            templates: templatesResponse.templates,
            tasks: tasksResponse.tasks
          }))
        );
      }),
      tap(() => this.rbs.finalScreen()),
      switchMap(({templates, tasks}) => {
        const dialogRef = this.dialog.open(PrintPriceTagTemplateComponent, {
          data: {
            action: this.selection.selected,
            all: true,
            templates: {
              templateGroup: templates,
              settedTemplates: tasks
            }
          },
          minWidth: '100vw'
        });
        return dialogRef.afterClosed();
      }),
      filter(res => !!res),
      tap(() => this.rbs.setDownloadScreen()),
      switchMap((res: { templates: { guid: string, quantity: number }[], action: 'attach' | 'detach' }) => {
        const requests = [];
        for (const selectedAction of this.selection.selected) {
          switch (res.action) {
            case 'attach':
              requests.push(this.service.AttachTemplates({
                userid: this.store.getUserId(),
                tasks: selectedAction.tasks.map(task => ({
                  guid: task,
                  templates: res.templates.map(t => ({
                    template: t.guid,
                    quantity: t.quantity || 1
                  }))
                }))
              }, this.store.futuretasks));
              break;
            case 'detach':
              requests.push(this.service.DetachTemplates({
                userid: this.store.getUserId(),
                tasks: selectedAction.tasks,
                templates: res.templates.map(t => t.guid)
              }, this.store.futuretasks));
              break;
          }
        }
        return forkJoin(requests);
      }),
      finalize(() => this.rbs.finalScreen())
    ).subscribe(
      () => {
        this.getActionNewLogic();
        this.selection.clear();
      },
      error => {
        this.sms.systemErrorMessage = error.message || error;
      }
    );
  }

  print() {
    if (this.store.useMobilePrinter && this.store.userSelectedPrinter) {
      this.flowPrinting();
    } else {
      this.navigateToPrinting();
    }
  }

  flowPrinting() {
    const regularActionName = "Регулярная цена";
    const regularAction: IAction = this.selection.selected.find((item) => item.name === regularActionName);
    const promoTasks: string[] = [].concat(...this.selection.selected.filter((item) => item.name !== regularActionName).map(item => item.tasks));

    if (regularAction) {
      this.rbs.setDownloadScreen();
      this.startFlowPrinting(regularAction.tasks).subscribe(
        res => {
          this.rbs.finalScreen();
          if (res.error) this.sms.systemErrorMessage = res.mes;
          if (promoTasks.length > 0) {
            this.showPopup(promoTasks);
          }
        },
        error => this.sms.systemErrorMessage = error.message || error
      );
    } else if (promoTasks.length > 0) {
      this.showPopup(promoTasks);
    }
  }

  showPopup(promoTasks: string[]) {
    this.dialog.open(AlertComponent, {
      data: {
        title: "Печать промо",
        content: "Вставьте желтую бумагу",
        buttonYes: true,
        buttonNo: false,
      }
    }).afterClosed().subscribe(() => this.flowPrintingPromo(promoTasks));
  }

  flowPrintingPromo(promoTasks: string[]) {
    this.rbs.setDownloadScreen();
    this.startFlowPrinting(promoTasks).subscribe(
      () => this.rbs.finalScreen(),
      error => {
        this.rbs.finalScreen();
        this.sms.systemErrorMessage = error.message || error;
      }
    );
  }

  startFlowPrinting(tasks: string[]): Observable<IResponse> {
    return this.service.Print({
      userid: this.store.getUserId(),
      type: "pricetagprint",
      printerGuid: this.store.userSelectedPrinter.guid,
      tasks: tasks,
      reprint: this.store.reprintType,
    }, this.store.futuretasks);
  }

  navigateToPrinting() {
    const t = this.selection.selected.reduce((acc, action) => [...acc, ...action.tasks], []);
    this.rbs.setDownloadScreen();
    this.store.getTasksByTemplate(t).subscribe(
      (res: {
        tasks: {
          [template: string]: string[]
        },
        templates: {
          printed?: boolean,
          template: string,
          name: string
        }[]
      }) => {
        this.store.PrintingInfo = {
          group: 'СЕГМЕНТЫ',
          positions: t.length,
          templates: res.templates,
          tasksByTemplate: res.tasks,
          taskWithTemplate: this.service.mergeTaskTemplate(res.tasks),
          printer: this.printerInfo,
          splitter: 'segment'
        };
        this.rbs.finalScreen();
        this.router.navigate(['printing'], {relativeTo: this.route.parent});
      }
    );
  }

  mergeTemplates(actions: IAction[]): string {
    const allTemplates = new Set<string>();

    // Собираем все шаблоны из выбранных действий
    for (const action of actions) {
      if (action.templates) {
        for (const template of action.templates) {
          allTemplates.add(template.guid);
        }
      }
    }

    // Если нет шаблонов, возвращаем пустую строку
    return allTemplates.size > 0 ? Array.from(allTemplates).join(',') : '';
  }

  openPrinterModal() {
    const templateString = this.mergeTemplates(this.selection.selected);
    this.rbs.setDownloadScreen();
    this.service.GetPrinters(templateString).pipe(
      tap(() => this.rbs.finalScreen()),
      switchMap((res: IHttpPrinter) => {
        const dialogPrint = this.dialog.open(PrinterModalComponent, {
          minWidth: '50vw',
          data: res.printers
        });
        return dialogPrint.afterClosed();
      }),
      filter(res => !!res),
      catchError(err => {
        this.sms.systemErrorMessage = err.error ? err.mes : 'Ошибка с получение списка принтеров';
        return EMPTY;
      }),
      finalize(() => this.rbs.finalScreen())
    ).subscribe(res => {
      this.printerInfo = res;
      this.print();
    });
  }

  revaluationWares(action: IAction) {
    this.store.initRevaluationWares();
    this.store.WaresFilters.offset = 0;
    this.store.WaresFilters.group = 'segment';
    this.rbs.setDownloadScreen();
    this.store.prepareSegmentRevaluationWares(action).subscribe(() => {
      this.rbs.finalScreen();
      this.router.navigate(['wares'], {relativeTo: this.route.parent});
    });
  }

  back() {
    window.history.back();
  }

  disabledCheckBox(): boolean {
    return false
  }

  getPrintTypeTitle(printType: ReprintTypes): string {
    return getReprintTypeTitle(printType);
  }

  onCheckboxChange(event: MatCheckboxChange, action: IAction) {
    if (event.checked) {
      this.selection.select(action);
    } else {
      this.selection.deselect(action);
    }
  }
}
