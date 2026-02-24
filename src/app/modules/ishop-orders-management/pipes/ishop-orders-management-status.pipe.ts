import { Pipe, PipeTransform } from '@angular/core';
import { EIshopOrdersManagementStatus } from '../enum/ishop-orders-management.enum';

@Pipe({
  name: 'ishopOrdersManagementStatus'
})
export class IshopOrdersManagementStatusPipe implements PipeTransform {

  transform(order: Object, args?: any): any {
    if (!order['pickings'] || !order['pickings'].length) {
      return 'Не взят';
    } else if (order['complete']) {
      return 'Отобран';
    }
    return 'В работе';
  }

}
