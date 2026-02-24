import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { IRevaluationWare } from '../models/revaluation-wares';
import { ITemplate } from '../models/template';


@Injectable({
  providedIn: 'root'
})
export class FormTemplatesService {

  constructor(private rest: RestService) {}


  combineTaskAndTemplates(wares: IRevaluationWare[], template: ITemplate, numberSelcetedPriceTag: number) {
    return wares.map((ware) => {

      const templates = ware.template.map((tem) => {
        let quantity: number = tem.quantity;

        if (template.template === tem.template) {
          quantity = numberSelcetedPriceTag
        }
        return { template: tem.template, quantity: quantity }
      });

      return {
        guid: ware.task,
        templates: templates
      }
    })
  }

  setQuantityForSelectedWares(template: ITemplate, num: number, selectionWares) {
    selectionWares.forEach((ware) => {
      ware.template.forEach((tem) => {
        if (template.template === tem.template) {
          tem.quantity = num
        }
      })
    })
  }


  formTask(ware: IRevaluationWare, template: ITemplate, selectionWares, numberSelcetedPriceTag: number) {
    return selectionWares.length ?
      this.combineTaskAndTemplates(selectionWares, template, numberSelcetedPriceTag):
      [
        {
          guid: ware.task,
          templates: ware.template.map((tem) => {

            let quantity: number = tem.quantity;

            if (template.template === tem.template) {
              quantity = numberSelcetedPriceTag
            }

            return { template: tem.template, quantity: quantity }
          })
        },
      ]
  }
}
