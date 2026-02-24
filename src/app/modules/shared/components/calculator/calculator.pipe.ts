import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'limitLength'
})
/**
 * Пайп возвращает строку с ограниченной длинной
 * stringLength - задает длину итоговой строки
 */
export class LimitLengthPipe implements PipeTransform {
    transform(value: string, stringLength: string): string {
        return value.substring(0, parseInt(stringLength, 10));
    }
}
