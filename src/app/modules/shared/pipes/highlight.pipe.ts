import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'highlight'
})
export class HighlightPipe implements PipeTransform {

  transform(value: any, args?: any): any {
    if (!args) {
      return value
    }
    else {
      args = args.toString();
      let reStr = '';
      let reg = new RegExp('^[0-9]+$');
      args.split('').forEach(function (elem) {
        if (!reg.test(elem)) {
          reStr += '\\' + elem
        } else {
          reStr += elem
        }
      });
      return value.replace(new RegExp(reStr, 'gi'), match => {
        return '<span class="highlight-text">' + match + '</span>';
      })
    }
  }

}
