import { Injectable } from '@angular/core';
import { IWare } from '../models/ware';
import { RestService } from '../../shared/services/rest.service';
import { IUser } from '../models/user';
import { IActionFilter, IDirection, ISegment, ISite, IWaresFilter, IDate } from '../models/filters';
import { PrintPriceTagService } from '../services/print-price-tag.service';

import { forkJoin, Observable, of, zip } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';
import {IPrintingInfo, ReprintTypes} from '../models/print';
import { IHttpRevaluationWares, IRevaluationRack, IRevaluationSegment, IRevaluationWare } from '../models/revaluation-wares';
import { IAction } from '../models/action';
import { IHttpTemplate, IHttpTemplateTask, ITemplate, ITemplateGroup } from '../models/template';
import { IPrinter } from '../models/printer';

@Injectable({
  providedIn: 'root'
})
export class PrintPriceTagStoreService {

  userSelectedPrinter: IPrinter;
  useMobilePrinter: boolean;
  reprintType: ReprintTypes;

  private revaluationWares: {
    action: IAction,
    segment: IRevaluationSegment[],
    filteredSegment: IRevaluationSegment[],
    site: IRevaluationRack[],
    filteredSite: IRevaluationRack[],
    wares: {
      totalQuantity: number,
      wares: IRevaluationWare[]
    }
    filteredWares: IRevaluationWare[]
  };
  private scannedWares: IWare[] = [];
  private readonly user: IUser = this.restService.auth;

  private _futuretasks = false;
  private _actions: IAction[] = [];
  defaultActions: IAction[] = [] // Исходные задания - приходят при запросе

  private actionFilters: IActionFilter = <IActionFilter>{
    direction: [],
    segment: [],
    sites: [],
    date: []
  };

  waresFilters: IWaresFilter = {
    filterByPrinted: 'all',
    group: 'segment',
    direction: [],
    segment: [],
    parent: [],
    site: [],
    offset: 0,
    limit: 20,
    order: ''
  };

  private printingInfo: IPrintingInfo = {
    group: 'СЕГМЕНТЫ',
    positions: 0,
    templates: [],
    tasksByTemplate: {},
    taskWithTemplate: [],
    printer: { name: '', guid: '' }
  };

  constructor(private restService: RestService,
              private service: PrintPriceTagService) {
    this.initRevaluationWares()
  }

  get actions(): IAction[] {
    return this._actions
  }

  set actions(actions: IAction[]) {
    this._actions = actions

  }
  get futuretasks(): boolean {
    return this._futuretasks
  }

  set futuretasks(futuretasks: boolean) {
    this._futuretasks = futuretasks
  }


  set ActionFilters(filters: IActionFilter) {
    const s1 = this.getSelectedDirections();
    const s2 = this.getSelectedSegments();
    const s3 = this.getSelectedSites();
    this.actionFilters = filters;
    this.setSelectedDirections(...s1);
    this.setSelectedSegments(...s2);
    this.setSelectedSite(...s3);
  }


  get ActionFilters(): IActionFilter {
    return this.actionFilters
  }

  getSelectedDirections(): IDirection[] {
    return this.actionFilters.direction.filter(item => item.selected);
  }

  getSelectedDate(): IDate[] {
    return this.actionFilters.date.filter(item => item.selected);
  }
  getSelectedSegments(): ISegment[] {
    return this.actionFilters.segment.filter(item => item.selected);
  }

  getSelectedSites(): ISite[] {
    return this.actionFilters.sites.reduce((acc, rack): ISite[] =>
      [...acc, ...rack.sites.filter(site => site.selected)], []);
  }


  setSelectedDate(...dates: IDate[]): void {
    this.actionFilters.date.forEach(d => d.selected = false);
    dates.forEach(selectedDate => {
      this.actionFilters.date.forEach(dateItem => {
        if (dateItem.date === selectedDate.date) {
          dateItem.selected = true;
          return;
        }
      });
    });
  }

  setSelectedDirections(...directions: IDirection[]): void {
    this.actionFilters.direction.forEach(d => d.selected = false);
    directions.forEach(selectedDirection => {
      this.actionFilters.direction.forEach(direction => {
        if (direction.directionCode === selectedDirection.directionCode) {
          direction.selected = true;
          return;
        }
      });
    });
  }

  setSelectedSegments(...segments: ISegment[]): void {
    this.actionFilters.segment.forEach(s => s.selected = false);
    segments.forEach(selectedSegment => {
      this.actionFilters.segment.find(segment => {
        if (segment.segmentCode === selectedSegment.segmentCode) {
          segment.selected = true;
          return true;
        }
      });
    });
  }

  setSelectedSite(...sites: ISite[]): void {
    sites.forEach(selectedSite => {
      this.actionFilters.sites.forEach(rack => {
        rack.sites.find(site => {
          if (selectedSite.siteBarcode === site.siteBarcode) {
            if (!rack.selected) {
              rack.selected = true;
            }
            site.selected = true;
            return true;
          }
        })
      });
    });
  }

  clearSelected(key: string): void {
    if (key === 'sites') {
      this.actionFilters[key] = [];
      return;
    }
    this.actionFilters[key] = [];
  }

  getUser(): IUser {
    return this.user;
  }

  getUserId(): string {
    return this.getUser().id.toString();
  }

  getWares(): IWare[] {
    return this.scannedWares.concat();
  }

  fetchTemplates(templates: ITemplateGroup[]): ITemplate[] {
    return templates.reduce((acc0, templateG0) => {
      return [...acc0, ...templateG0.rows.reduce((acc1, templateG1) => {
        if (!templateG1.isGroup) {
          acc1.push(templateG1)
        }
        if (templateG1.isGroup) {
          return [...acc1, ...templateG1.rows.reduce((acc2, templateG2) => {
            if (!templateG2.isGroup) {
              acc2.push(templateG2)
            }
            return acc2;
          }, [])]
        } else {
          return acc1
        }
      }, [])]
    }, []);
  }

  updateWares(wares: IWare[]): Observable<IWare[]> {
    return this.service.GetTemplates()
      .pipe(
        switchMap(res => {
          const templates = this.fetchTemplates(res.templates);
          this.scannedWares.forEach(ware => {
            wares.find(newWare => {
              if (ware.code === newWare.code) {
                ware.price = newWare.price;
                ware.rest = newWare.rest;
                ware.templates = newWare.templates;
                templates.forEach(template => {
                  ware.templates.find((wareTemplate, i) => {
                    if (template.guid === wareTemplate.guid) {
                      ware.templates[i] = { ...wareTemplate, name: template.name };
                      return true;
                    }
                  })

                });
                return true;
              }
            })
          });
          return of(this.scannedWares)
        })
      )
  }

  addWare(ware: IWare): void {
    this.scannedWares.push(ware);
  }
  setWares(wares: IWare[]) {
    this.scannedWares = wares;
  }

  deleteWares(wares: IWare[]): void {
    for (let i = 0; i < wares.length; i++) {
      const index = this.scannedWares.findIndex(ware => ware.code === wares[i].code);
      this.scannedWares.splice(index, 1);
    }
  }

  clearWares(): void {
    this.scannedWares = [];
  }

  get PrintingInfo(): IPrintingInfo {
    return this.printingInfo;
  }

  set PrintingInfo(value: IPrintingInfo) {
    this.printingInfo = value;
  }

  getTasksByTemplate(tasks: string[]): Observable<{
    tasks: {
      [template: string]: string[]
    },
    templates: {
      printed?: boolean,
      template: string,
      name: string
    }[]
  }> {
    this.printingInfo = {
      group: 'СЕГМЕНТЫ',
      positions: 0,
      templates: [],
      tasksByTemplate: {},
      printer: { name: '', guid: '' }
    };
    return zip(
      this.service.GetTemplatesByTasks({
        userid: this.getUserId(),
        tasks: tasks
      }, this.futuretasks),
      this.service.GetTemplates()
    )
      .pipe(
        map(
          res => {
            const resTasks = {};
            const resTemplates = [];
            const _tasks = res[0].tasks;
            const templates = this.fetchTemplates(res[1].templates);
            _tasks.forEach(task => {
              task.templates.forEach(template => {
                templates.find(t => {
                  if (t.guid === template.template) {
                    if (!resTasks[template.template]) {
                      resTasks[template.template] = [];
                      resTemplates.push({ name: t.name, template: t.guid })
                    }
                    resTasks[template.template].push(task.guid);
                    return true;
                  }
                })
              })
            });
            return { tasks: resTasks, templates: resTemplates };
          }
        )
      )
  }

  get WaresFilters(): IWaresFilter {
    return this.waresFilters
  }

  set WaresFilters(value: IWaresFilter) {
    this.waresFilters = value;
  }

  setRevaluationWaresFilter(
    price: '' | 'price asc' | 'price desc',
    printed: 'all' | 'printed' | 'notPrinted' | 'setted'
  ) {
    this.WaresFilters.order = price;
    this.WaresFilters.filterByPrinted = printed;
    switch (this.waresFilters.group) {
      case 'segment': {
        this.RevaluationWares.filteredSegment = this.RevaluationWares.segment.reduce(
          (acc0, s) => {
            const data = s.data.filter(w => {
              return this.filterWare(w, price, printed);
            });
            if (data.length) {
              acc0.push({ ...s, data })
            }
            return acc0
          }, []);
        break;
      }
      case '': {
        this.RevaluationWares.filteredWares = this.RevaluationWares.wares.wares.filter(w => {
          return this.filterWare(w, price, printed);
        });
        break;
      }
      case 'site': {
        this.RevaluationWares.filteredSite = this.RevaluationWares.site.reduce(
          (acc0, r) => {
            const sites = r.sites.reduce(
              (acc1, s) => {
                const data = s.data.filter(w => {
                  return this.filterWare(w, price, printed)
                });
                if (data.length) {
                  acc1.push({ ...s, data });
                }
                return acc1;
              }, []
            );
            if (sites.length) {
              acc0.push({ ...r, sites });
            }
            return acc0;
          }, []
        );
        break;
      }
    }
  }

  filterWare(w: IRevaluationWare, price, printed) {
    let pCond, prCond: boolean;
    switch (price) {
      case '':
        pCond = true;
        break;
      case 'price asc':
        pCond = w.price.percentchange >= 0;
        break;
      case 'price desc':
        pCond = w.price.percentchange < 0;
        break;
    }
    switch (printed) {
      case 'setted':
        prCond = w.setted > 0;
        break;
      case 'all':
        prCond = true;
        break;
      case 'notPrinted':
        prCond = w.printed === 0;
        break;
      case 'printed':
        prCond = w.printed > 0;
        break;
    }
    return pCond && prCond;
  }


  getActionsOfPrinting(action?: IAction): Observable<IHttpRevaluationWares> {

    return this.service.GetActionsOfTemplatesPrinting(this.getUserId(), {
      ...this.WaresFilters,
      direction: this.ActionFilters.direction.filter(d => d.selected).map(d => d.directionCode),
      segment: this.ActionFilters.segment.filter(s => s.selected).map(s => s.segmentCode),
      site: this.ActionFilters.sites.reduce(
        (acc, rack) => [...acc, ...rack.sites.filter(s => s.selected).map(s => s.siteBarcode)], []
      ),
      parent: action ? action.parent : [],
    }, this.futuretasks)
  }

  prepareSegmentRevaluationWares(action?: IAction): Observable<any> {
    return this.getActionsOfPrinting(action)
      .pipe(
        switchMap(res => this.addTemplatesToSegmentRevaluationWares(res)),
        tap((segments: IRevaluationSegment[]) => {
          if (this.RevaluationWares.segment.length) {
            segments.forEach(s0 => {
              this.RevaluationWares.segment.find(s1 => {
                if (s1.code === s0.code) {
                  s1.data.push(...s0.data);
                  return true;
                }
              })
            });
          } else {
            this.RevaluationWares.segment = (segments as IRevaluationSegment[]);
          }

          this.RevaluationWares.action = action;
          this.setRevaluationWaresFilter(this.WaresFilters.order, this.WaresFilters.filterByPrinted);
          this.WaresFilters.offset += this.WaresFilters.limit;
        }))
  }

  prepareTemplates(tasks: string[]): Observable<[IHttpTemplate, IHttpTemplateTask]> {
    return forkJoin([
      this.service.GetTemplates(),
      this.service.GetTemplatesByTasks({
        userid: this.getUserId(),
        tasks: tasks
      }, this.futuretasks)
    ])
  }

  addTemplatesToSegmentRevaluationWares(wares: IHttpRevaluationWares): Observable<IRevaluationSegment[]> {
    const tasks = (wares.actions as IRevaluationSegment[]).reduce(
      (acc0, s) => [...acc0, ...s.data.reduce(
        (acc1, w) => [...acc1, w.task], []
      )], []
    );
    return this.prepareTemplates(tasks)
      .pipe(
        map(([t, tt]) => [t, tt, wares]),
        switchMap(res => {
          const templates = this.fetchTemplates((res[0] as IHttpTemplate).templates);
          const templatesByTasks = (res[1] as IHttpTemplateTask).tasks;
          const segments = ((res[2] as IHttpRevaluationWares).actions as IRevaluationSegment[]);
          segments.forEach(s => s.data.forEach(w => {
            w.template = [];
            templatesByTasks.find(task => {
              if (task.guid === w.task) {
                task.templates.forEach(tbt => {
                  templates.find(t => {
                    if (tbt.template === t.guid) {
                      w.template.push({ ...tbt, name: t.name });
                      return true;
                    }
                  })
                });
                return true;
              }
            })
          }));
          return of(segments)
        })
      );
  }

  prepareWaresRevaluationWares(action?: IAction): Observable<any> {
    return this.getActionsOfPrinting(action)
      .pipe(
        switchMap(res => {
          this.RevaluationWares.wares.totalQuantity = res.totalQuantity;
          return this.addTemplatesToRevaluationWares(res.actions as IRevaluationWare[]);
        }),
        tap((wares: IRevaluationWare[]) => {
          this.RevaluationWares.wares.wares.push(...wares);
          this.setRevaluationWaresFilter(this.WaresFilters.order, this.WaresFilters.filterByPrinted);
          this.WaresFilters.offset += this.WaresFilters.limit;
          this.RevaluationWares.action = action;
        }));
  }

  addTemplatesToRevaluationWares(wares: IRevaluationWare[]): Observable<IRevaluationWare[]> {
    const tasks = wares.reduce(
      (acc0, s) => [...acc0, s.task], []
    );
    return this.prepareTemplates(tasks)
      .pipe(
        switchMap(res => {
          const templates = this.fetchTemplates((res[0] as IHttpTemplate).templates);
          const templatesByTasks = (res[1] as IHttpTemplateTask).tasks;
          wares.forEach(w => {
            w.template = [];
            templatesByTasks.find(task => {
              if (task.guid === w.task) {
                task.templates.forEach(tbt => {
                  templates.find(t => {
                    if (tbt.template === t.guid) {
                      w.template.push({ ...tbt, name: t.name });
                      return true;
                    }
                  })
                });
                return true;
              }
            })
          });
          return of(wares);
        })
      );
  }

  prepareSitesRevaluationWares(action?: IAction): Observable<IRevaluationRack[]> {
    return this.getActionsOfPrinting(action)
      .pipe(
        switchMap(res => this.addTemplatesToRevaluationSite(res)),
        tap((racks: IRevaluationRack[]) => {
          if (this.RevaluationWares.site.length) {
            racks.forEach(r0 => {
              r0.sites.forEach(s0 => {
                this.RevaluationWares.site.forEach(r1 => {
                  r1.sites.forEach(s1 => {
                    if (s1.siteName === s0.siteName) {
                      s1.data.push(...s0.data)
                    }
                  })
                })
              })
            })
          } else {
            this.RevaluationWares.site = (racks as IRevaluationRack[]);
          }
          this.setRevaluationWaresFilter(this.WaresFilters.order, this.WaresFilters.filterByPrinted);
          this.WaresFilters.offset += this.WaresFilters.limit;
          this.RevaluationWares.action = action;
        }));
  }

  addTemplatesToRevaluationSite(racks: IHttpRevaluationWares): Observable<IRevaluationRack[]> {
    const tasks = (racks.actions as IRevaluationRack[]).reduce(
      (acc0, r) => [...acc0, ...r.sites.reduce(
        (acc1, s) => [...acc1, ...s.data.reduce(
          (acc2, w) => [...acc2, w.task], []
        )], []
      )], []
    );
    return this.prepareTemplates(tasks)
      .pipe(
        map(([t, tt]) => [t, tt, racks]),
        switchMap(res => {
          const templates = this.fetchTemplates((res[0] as IHttpTemplate).templates);
          const templatesByTasks = (res[1] as IHttpTemplateTask).tasks;
          const revaluationRacks = ((res[2] as IHttpRevaluationWares).actions as IRevaluationRack[]);
          revaluationRacks.forEach(r => {
            r.sites.forEach(s => {
              s.data.forEach(w => {
                w.template = [];
                templatesByTasks.find(task => {
                  if (task.guid === w.task) {
                    task.templates.forEach(tbt => {
                      templates.find(t => {
                        if (tbt.template === t.guid) {
                          w.template.push({ ...tbt, name: t.name });
                          return true;
                        }
                      })
                    });
                    return true;
                  }
                })
              })
            })
          });
          return of(revaluationRacks)
        })
      );
  }

  initRevaluationWares() {
    this.RevaluationWares = {
      action: null,
      segment: [],
      filteredSegment: [],
      site: [],
      filteredSite: [],
      wares: {
        wares: [],
        totalQuantity: 0
      },
      filteredWares: []
    };
  }

  public scannedSelectWare: IWare;
  public scannedSaveWares: IWare[] = [];
  isAllSelectedWare = false;
  flagEdit: boolean;


  setGroupFilter(filter: '' | 'site' | 'segment') {
    this.waresFilters.group = filter;
    switch (filter) {
      case '':
        this.WaresFilters.offset = 0;
        this.RevaluationWares.wares.wares = [];
        this.RevaluationWares.wares.totalQuantity = 0;
        return this.prepareWaresRevaluationWares(this.RevaluationWares.action)
      case 'segment':
        this.WaresFilters.offset = 0;
        this.RevaluationWares.segment = [];
        return this.prepareSegmentRevaluationWares(this.RevaluationWares.action)

      case 'site':
        this.WaresFilters.offset = 0;
        this.RevaluationWares.site = [];
        return this.prepareSitesRevaluationWares(this.RevaluationWares.action)
    }
  }

  get RevaluationWares(): {
    action: IAction,
    segment: IRevaluationSegment[],
    filteredSegment: IRevaluationSegment[],
    site: IRevaluationRack[],
    filteredSite: IRevaluationRack[],
    wares: {
      totalQuantity: number,
      wares: IRevaluationWare[]
    },
    filteredWares: IRevaluationWare[]
  } {
    return this.revaluationWares;
  }

  set RevaluationWares(value: {
    action: IAction,
    segment: IRevaluationSegment[],
    filteredSegment: IRevaluationSegment[],
    site: IRevaluationRack[],
    filteredSite: IRevaluationRack[],
    wares: {
      totalQuantity: number,
      wares: IRevaluationWare[]
    },
    filteredWares: IRevaluationWare[]
  }) {
    this.revaluationWares = value;
  }

  get isFlowModePrinterSelected(): boolean {
    return this.userSelectedPrinter && this.userSelectedPrinter.mobile;
  }

}
