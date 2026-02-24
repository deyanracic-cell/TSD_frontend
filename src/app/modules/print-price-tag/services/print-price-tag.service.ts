import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { IQuantityTasks } from '../models/quantity-tasks';
import { UrlModels } from '../../../models/urls.model';
import { IHttpTask } from '../models/action';
import { IHttpFilter, IWaresFilter } from '../models/filters';
import { IPrint } from '../models/print';
import { IResponse } from '../models/response';
import { IHttpPrinter, IPrinter } from '../models/printer';
import { IHttpTemplate, IHttpTemplateTask, ISendTemplateTask, ITemplate } from '../models/template';
import { RestService } from '../../shared/services/rest.service';
import { PriceTagTemplate, IHttpWare, IWare } from '../models/ware';
import { IHttpRevaluationWares } from '../models/revaluation-wares';
import { NumericInputModalComponent } from '../components/common/numeric-input-modal/numeric-input-modal.component';
import { filter, map, switchMap, tap } from 'rxjs/operators';
import { MatDialog } from '@angular/material';
import { hmsResponseHandler } from "../../../helpers/hmsHandler";

@Injectable({
  providedIn: 'root'
})
export class PrintPriceTagService {

  constructor(private rest: RestService) {
  }

  GetQuantityTasks(userid: string, futuretasks: boolean): Observable<IQuantityTasks> {
    return this.rest.get(UrlModels.apiPrintPriceTagQuantityTasks, {userid: userid, futuretasks})
      .pipe(map(hmsResponseHandler))
  }

  GetActions(userId: string, futuretasks: boolean, direction?: string[], segment?: string[], site?: string[], ): Observable<IHttpTask> {
    const directionStr = direction ? direction.join() : '';
    const segmentStr = segment ? segment.join() : '';
    const siteStr = site ? site.join() : '';
    return this.rest.get(UrlModels.apiPrintPriceTagActions, {
      userid: userId.toString(),
      direction: directionStr,
      segment: segmentStr,
      site: siteStr,
      futuretasks
    })
      .pipe(map(hmsResponseHandler))
  }

  GetActionsOfTemplatesPrinting(userid: string, filter: IWaresFilter, futuretasks: boolean): Observable<IHttpRevaluationWares> {
    const directionStr = filter.direction ? filter.direction.join() : '';
    const segmentStr = filter.segment ? filter.segment.join() : '';
    const site = filter.site
    const sendFilter = {...filter, direction: directionStr, segment: segmentStr, site: site};
    return this.rest.post(UrlModels.apiPrintPriceTagActions, {userid, futuretasks: futuretasks, ...sendFilter})
  }

  GetFilters(userId: string, futuretasks: boolean, direction?: string[], segment?: string[]): Observable<IHttpFilter> {
    const directionStr = direction && direction.length ? direction.join() : '';
    const segmentStr = segment && segment.length ? segment.join() : '';
    return this.rest.get(UrlModels.apiPrintPriceTagFilters, {
      userid: userId,
      direction: directionStr,
      segment: segmentStr,
      futuretasks
    });
  }

  GetPrinters(template?: string): Observable<IHttpPrinter> {
    if (template) {
      return this.rest.get(UrlModels.printers,
        {template: template}
      )
    }
    return this.rest.get(UrlModels.printers)
  }
  GetTemplates(printer?: IPrinter): Observable<IHttpTemplate> {
    const params = printer ? {'printerGuid': printer.guid} : {};
    return this.rest.get(UrlModels.apiPrintPriceTagTemplates, params)
  }

  Print(print: IPrint, futuretasks: boolean): Observable<IResponse> {
    return this.rest.post(UrlModels.apiPrintPriceTagPrint, {...print, futuretasks})
  }

  GetTemplatesByTasks(tasks: ISendTemplateTask, futuretasks: boolean): Observable<IHttpTemplateTask> {
    return this.rest.post(UrlModels.apiPrintPriceTagTemplateByTasks, {...tasks, futuretasks})
  }

  AttachTemplates(templates: {
    userid: string,
    tasks: {
      guid: string,
      templates: {
        template: string,
        quantity: number
      }[]
    }[],
  }, futuretasks: boolean): Observable<IHttpTemplate> {
    return this.rest.post(UrlModels.apiPrintPriceTagTemplates, {...templates, futuretasks})
  }

  DetachTemplates(templates: {
    userid: string,
    tasks: string[],
    templates: string[]
  }, futuretasks: boolean): Observable<IHttpTemplate> {
    return this.rest.delete(UrlModels.apiPrintPriceTagTemplates, {...templates, futuretasks})
  }

  GetUserTemplates(userid: string): Observable<IHttpWare> {
    return this.rest.get(UrlModels.apiPrintPriceTagUserTemplates, {userid})
  }

  /**
   * Устанавливает шаблоны ценников ручной печати (данные на сервере перезаписываются в разрезе товара).
   * @param wares данные по устанавливаемым шаблонам.
   * @returns результат установки.
   */
  AttachUserTemplates(wares: {
    userid: string,
    wares: PriceTagTemplate[]
  }): Observable<IHttpWare> {
    return this.rest.post(UrlModels.apiPrintPriceTagUserTemplates, wares)
  }

  DetachUserTamplates(wares: {
    userid: string,
    wares: string[]
  }): Observable<IResponse> {
    return this.rest.delete(UrlModels.apiPrintPriceTagUserTemplates, wares)
  }

  createTask(userid: string, printer?: IPrinter): Observable<IResponse> {
    const params = {
      userid,
      printerGuid: printer ? printer.guid : ''
    }
    return this.rest.post(UrlModels.apiPrintPriceTag, params)
  }

  checkPrinter(template: string, printerGuid: string): Observable<IHttpTemplate> {
    // Проверка шаблона принтера с выбранным шаблоном
    return this.rest.get(UrlModels.apiCheckPrinter, {
      template: template,
      printerGuid: printerGuid
    })
  }

  mergeTaskTemplate(data: Record<string, string[]>): {template: string, task: string}[] {
    const res = []
    for (const [template, tasks] of Object.entries(data)) {
      for (const task of tasks) {
        res.push({template, task})
      }
    }
    return res
  }

}
