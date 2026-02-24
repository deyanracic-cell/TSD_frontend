import { Pipe, PipeTransform } from '@angular/core';


/**
 * Pipe для отчетов
 * getInt удалит все символы кроме цифр
 * getAmount вернет цену в рублях(amount/100) и удалит остаток копеек
 * rmLastChar удалит последний символ если значение формата ii.ii
 * */
@Pipe({
    name: 'strformat'
})
export class StrFormatPipe implements PipeTransform {

  transform(value: any, args?: any) {
    let str = value;
    switch (args){
      case 'getInt': str = this.getInt(value); break;
      case 'getAmount': str = this.getAmount(value); break;
      case 'rmLastChar': str = this.rmLastChar(value); break;
    }
    return str;
  }

  private getInt(value:string | number) {
    return JSON.stringify(value).replace(/[^0-9]+/g, "");
  }
  private getAmount(amount) {
    return JSON.stringify(parseInt(amount) / 100).replace(/\.[0-9]+/g, "");
  }

  private rmLastChar(value:string | number) {
    let str = JSON.stringify(value);
    if (str.match(/\.[0-9]{2,3}/))
      return JSON.stringify(value).slice(0, -1);
    else
      return str;
  }

}
