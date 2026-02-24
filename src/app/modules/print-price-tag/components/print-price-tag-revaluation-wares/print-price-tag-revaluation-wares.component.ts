import {Component, OnInit, ViewChild} from '@angular/core';
import {PrintPriceTagStoreService} from '../../stores/print-price-tag-store.service';
import {SelectionModel} from '@angular/cdk/collections';
import {PrintPriceTagTemplateComponent} from '../print-price-tag-template/print-price-tag-template.component';
import {catchError, filter, finalize, map, switchMap, tap} from 'rxjs/operators';
import {PrintPriceTagService} from '../../services/print-price-tag.service';
import {MatDialog} from '@angular/material';
import {SystemMessageService} from '../../../shared/services/system-message.service';
import {ActivatedRoute, Router} from '@angular/router';
import {IRevaluationRack, IRevaluationSegment, IRevaluationSite, IRevaluationWare} from '../../models/revaluation-wares';
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";
import {EMPTY, Observable, of, zip} from "rxjs";
import * as _ from 'lodash';
import {PrinterModalComponent} from "../../../shared/components/printer-modal/printer-modal.component";
import {IHttpPrinter} from "../../models/printer";

@Component({
  selector: 'app-print-price-tag-revaluation-wares',
  templateUrl: './print-price-tag-revaluation-wares.component.html',
  styleUrls: ['./print-price-tag-revaluation-wares.component.scss']
})
export class PrintPriceTagRevaluationWaresComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  filterByPrinted = [
    {en: 'all', ru: 'ВСЕ'},
    {en: 'printed', ru: 'РАСПЕЧАТАНО'},
    {en: 'notPrinted', ru: 'НЕ РАСПАЧАТАНО'}
  ];

  groupFilter = [
    {en: '', ru: 'ТОВАРЫ'},
    {en: 'site', ru: 'МЕСТА'},
    {en: 'segment', ru: 'СЕГМЕНТЫ'}
  ];

  selectionWares: SelectionModel<IRevaluationWare> = new SelectionModel<IRevaluationWare>(true);
  selectionSegments: SelectionModel<IRevaluationSegment> = new SelectionModel<IRevaluationSegment>(true);
  selectionRacks: SelectionModel<IRevaluationRack> = new SelectionModel<IRevaluationRack>(true);
  selectionSites: SelectionModel<IRevaluationSite> = new SelectionModel<IRevaluationSite>(true);

  constructor(public store: PrintPriceTagStoreService,
              private service: PrintPriceTagService,
              private dialog: MatDialog,
              private sms: SystemMessageService,
              private router: Router,
              private route: ActivatedRoute) {
  }

  ngOnInit() {
    if (!this.store.RevaluationWares.action) {
      this.router.navigate(['revaluation-list'], {relativeTo: this.route.parent})
    }
  }

  selectFilter(
    price: '' | 'price asc' | 'price desc' = this.store.WaresFilters.order,
    printed: 'all' | 'printed' | 'notPrinted' | 'setted' = this.store.WaresFilters.filterByPrinted
  ) {
    this.store.setRevaluationWaresFilter(
      this.store.WaresFilters.order !== price ? price : '', printed
    );
    this.reselectAccordingToFilter();
  }

  selectGroupFilter(filter: { value: '' | 'site' | 'segment' }) {
    this.rbs.setDownloadScreen()
    this.store.setGroupFilter(filter.value).subscribe(
      () => this.rbs.finalScreen()
    );
    this.reselectAccordingToFilter();
  }

  reselectAccordingToFilter() {
    const selected = this.selectionWares.selected;
    switch (this.store.WaresFilters.group) {
      case 'segment': {
        const filtered = [];
        this.store.RevaluationWares.filteredSegment.forEach(s => {
          selected.forEach(sel => {
            filtered.push(...s.data.filter(w => w.task === sel.task))
          })
        });
        this.selectionWares.clear();
        this.selectionWares.select(...filtered);
        break;
      }
      case 'site': {
        const filtered = [];
        this.store.RevaluationWares.filteredSite.forEach(rack => {
          rack.sites.forEach(s => {
            selected.forEach(sel => {
              filtered.push(...s.data.filter(w => w.task === sel.task))
            })
          })
        });
        this.selectionWares.clear();
        this.selectionWares.select(...filtered);
        break;
      }
      case '': {
        const filtered = [];
        selected.forEach(sel => {
          filtered.push(...this.store.RevaluationWares.filteredWares.filter(w => w.task === sel.task))
        });
        this.selectionWares.clear();
        this.selectionWares.select(...filtered);
        break;
      }
    }

  }

  openTemplateModal() {
    this.rbs.setDownloadScreen();
    zip(
      this.service.GetTemplates(),
      this.service.GetTemplatesByTasks({
        userid: this.store.getUserId(),
        tasks: this.selectionWares.selected.map(w => w.task)
      }, this.store.futuretasks)
    )
      .pipe(
        tap(() => this.rbs.finalScreen()),
        switchMap((res) => {
          const dialogRef = this.dialog.open(PrintPriceTagTemplateComponent, {
            data: {
              action: this.store.RevaluationWares.action,
              all: true,
              templates: {
                templateGroup: res[0].templates,
                settedTemplates: res[1].tasks
              }
            },
            minWidth: '100vw'
          });
          return dialogRef.afterClosed()
        }),
        filter(res => !!res),
        tap(() => this.rbs.setDownloadScreen()),
        switchMap((res: { templates: { guid: string, name: string }[], action: 'attach' | 'detach' }) => {
          switch (res.action) {
            case 'attach':
              return this.getTasks$().pipe(switchMap((tasks) => {
                return this.service.AttachTemplates({

                  userid: this.store.getUserId(),
                  tasks: _.unionBy(tasks.map(task => {
                    return {
                      guid: task, templates: res.templates.map(t => {
                        return {template: t.guid, quantity: 1}
                      })
                    }
                  }), 'guid'),
                }, this.store.futuretasks);
              }))

            case 'detach':
              return this.getTasks$().pipe(switchMap((tasks) => {
                return this.service.DetachTemplates({
                  userid: this.store.getUserId(),
                  tasks: _.unionBy(tasks),
                  templates: []
                }, this.store.futuretasks)
              }))

          }
        }),
        switchMap(() => this.store.addTemplatesToRevaluationWares(this.selectionWares.selected))
      )
      .subscribe(
        () => this.rbs.finalScreen(),
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.message || error.mes;
        }
      )
  }

  mergeTemplates(templates: {
    printed?: boolean,
    template: string,
    name: string
  }[]): string {
    const allTemplates = new Set<string>();
    for (const temp of templates) {
      allTemplates.add(temp.template);
    }
    return Array.from(allTemplates).join(',')
  }

  openPrinterModal(templates: {
    printed?: boolean,
    template: string,
    name: string
  }[]) {
    const templateString = this.mergeTemplates(templates);
    this.service.GetPrinters(templateString)
      .pipe(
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
          if (err.error) {
            this.sms.systemErrorMessage = err.mes;
          } else {
            this.sms.systemErrorMessage = 'Ошибка с получение списка принтеров'
          }
          return EMPTY
        }),
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe(
        res => {
          this.store.isAllSelectedWare = false;
          this.store.PrintingInfo.printer = res
          this.router.navigate(['printing'], {relativeTo: this.route.parent});
        });
  }

  print() {
    this.rbs.setDownloadScreen();
    this.getTasks$().pipe(
      switchMap(tasks => this.store.getTasksByTemplate(tasks).pipe(
        map(res => ({tasks, res})),
      )),
    ).subscribe(({tasks, res}) => {
      this.store.PrintingInfo = {
        group: this.groupFilter.find(f => f.en === this.store.WaresFilters.group).ru,
        positions: tasks.length,
        templates: res.templates,
        tasksByTemplate: res.tasks,
        taskWithTemplate: this.service.mergeTaskTemplate(res.tasks),
        printer: {name: '', guid: ''}
      };
      this.router.navigate(['printing'], {relativeTo: this.route.parent});
    }, error => {
      this.rbs.finalScreen();
      this.sms.systemErrorMessage = error || error.message || error.mes;
    });
  }

  getAllTasksEmptyGroup(data, selectedTasks: IRevaluationWare[]) {
    let tasks = []
    if (this.store.WaresFilters.group === '') {
      if (this.store.isAllSelectedWare) {
        const wares = data.actions as IRevaluationWare[];
        wares.map((ware) => {
          tasks.push(ware.task);
        })
      } else {
        tasks = selectedTasks
      }
    }
    return tasks
  }

  getTasks$(): Observable<string[]> {
    const t = this.selectionWares.selected.reduce((acc, action) => [...acc, action.task], []);

    let segmentRequest = [], siteRequest = [];

    if (this.store.WaresFilters.group === 'segment') {
      segmentRequest = this.selectionSegments.selected.map(s => s.code);
    }

    if (this.store.WaresFilters.group === 'site') {
      siteRequest = this.selectionSites.selected.map(s => s.siteBarcode);
    }

    const tasks$ = (this.selectionSegments.selected.length + this.selectionRacks.selected.length +
      this.selectionSites.selected.length + t.length) ?

      this.service.GetActionsOfTemplatesPrinting(this.store.getUserId(), {
        segment: segmentRequest,
        direction: [],
        group: this.store.WaresFilters.group,
        limit: 0,
        offset: 0,
        order: '',
        parent: this.store.RevaluationWares.action.parent,
        site: siteRequest
      }, this.store.futuretasks).pipe(
        map(data => {
          let tasks = [];

          tasks = this.getAllTasksEmptyGroup(data, t)

          if (this.store.WaresFilters.group === 'segment') {

            const sergmentRacks = (data.actions as IRevaluationSegment[])
              .filter(rack => {
                return (rack.data.map(
                  (site) => !!this.selectionSites.selected.find(
                    (selectdSite) => site.task === selectdSite.siteBarcode)
                )).some((siteSelect) => siteSelect === true)
              });

            // const segments = data.actions as IRevaluationSegment[];
            const segmentsWaresTasks = {};
            tasks = sergmentRacks.reduce((acc, segment) => {
              return [...acc, ...segment.data.map(ware => {
                segmentsWaresTasks[ware.task] = true;
                return ware.task;
              })];
            }, []);
            t.forEach(task => {
              if (!segmentsWaresTasks[task]) {
                tasks.push(task);
              }
            });

          }
          if (this.store.WaresFilters.group === 'site') {

            const siteRacks = (data.actions as IRevaluationRack[])
              .filter(rack => {
                return (rack.sites.map(
                  (site) => !!this.selectionSites.selected.find(
                    (selectdSite) => site.siteBarcode === selectdSite.siteBarcode)
                )).some((siteSelect) => siteSelect === true)
              });

            const racksTasksDict = {};
            tasks = siteRacks.reduce((acc, r) => {
              const d = r.sites.reduce((accS, s) => {
                return [...accS, ...s.data.map(w => {
                  racksTasksDict[w.task] = true;
                  return w.task;
                })];
              }, []);
              return [...acc, ...d];
            }, [])
            t.forEach(task => {
              if (!racksTasksDict[task]) {
                tasks.push(task);
              }
            })
          }

          return tasks;
        }),
      ) :
      of(t);
    return tasks$;
  }

  back() {
    window.history.back();
  }

}
