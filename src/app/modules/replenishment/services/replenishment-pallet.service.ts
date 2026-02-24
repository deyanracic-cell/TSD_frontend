import { Injectable } from '@angular/core';
import { ReplenishmentTask, ReplenishmentWare } from '../models/replenishment.models';

@Injectable()
export class ReplenishmentPalletService {

  palletBarcode: string;

  constructor() { }

  handleTaskData(response: Object): ReplenishmentTask {
    const dictSites = {};
    const dictWares = {};
    const waresObject: Object = {};
    response['rows'].forEach(dataValue => {
      dataValue['wares'].forEach(sitesValue => {
        sitesValue['wares'].forEach(waresValue => {
          if (!this.palletBarcode || this.palletBarcode === sitesValue['object']['palletBarcode']) {
            // собираем массив дат изготовления
            const key = waresValue['code'] + (dataValue['sale']['positionBarcode'] || 'null');
            if (!waresObject[key]) {
              waresObject[key] = {
                ...waresValue,
                object: sitesValue['object'],
                sale: dataValue['sale'],
                dates: [waresValue]
              };
            } else {
              waresObject[key]['dates'].push(waresValue);
              waresObject[key]['rest'] += waresValue['rest'];
              waresObject[key]['restPallet'] += waresValue['restPallet'];
              waresObject[key]['replenish'] += waresValue['replenish'];
            }
          }
        });
        dictSites[dataValue['sale']['position']] = true;
      });
    });
    const taskWares = Object.keys(waresObject).map((key) => {
      waresObject[key]['dates'].sort((a, b) => b['data'] - a['data']); // сортировка дат по убыванию
      if (dictWares[waresObject[key]['code']] || (dictWares[waresObject[key]['code']] = [])) {
        dictWares[waresObject[key]['code']].push(waresObject[key]);
      }
      return <ReplenishmentWare>waresObject[key];
    });
    const result = <ReplenishmentTask> {
      wares: taskWares.sort(this.sortByPosition),
      guid: response['rows'][0]['wares'][0]['replenishment']['guid'],
      taskGuid: response['rows'][0]['wares'][0]['task']['guid'],
      pallet: response['rows'][0]['wares'][0]['object']['palletBarcode'],
      dictWares: dictWares,
      dictSites: dictSites
    };
    console.log(result); // FIXME
    return result;
  }

  private sortByPosition(a: ReplenishmentWare, b: ReplenishmentWare): number {
    const a_val = a.sale.position || 0;
    const b_val = b.sale.position || 0;
    return ((!a_val || b_val < a_val) && 1) || ((!b_val || b_val > a_val) && -1) || b.rest - a.rest;
  }
}
