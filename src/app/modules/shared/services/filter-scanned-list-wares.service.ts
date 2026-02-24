import {Injectable} from "@angular/core";
import {WareInterface} from "../interfaces/ware.interface"

@Injectable({
  providedIn: 'root'
})

export class FilterScanedListWaresService {

  codeList: string[] = []

  get waresCodesList(): string[] {
    return this.codeList
  }

  set waresCodesList(data: string[]) {
    this.codeList = data
  }

  addCodeToList(codeWare: string) {
    const index = this.codeList.findIndex(code => code === codeWare);
    if (index < 0) {
      this.codeList.unshift(codeWare);
    } else {
      // Удаляем элемент из текущей позиции
      const [matchedCode] = this.codeList.splice(index, 1);
      // Добавляем его в начало массива
      this.codeList.unshift(matchedCode);
    }
  }

  delCodeWare(codeWare: string) {
    const index = this.codeList.findIndex(code => code === codeWare);
    if (index !== -1) {
      this.codeList.splice(index, 1);
    }
  }

  filterDataList(data: any[], waresCodes: string[]): any[] {
    // Создаем map для быстрого доступа к элементам по code
    const dataMap = new Map<string, any>();
    data.forEach((item: any) => {
      if (item.wares.code) {
        dataMap.set(item.wares.code, item);
      }
    });
    // Ищем элементы по waresCodes среди обоих ключей
    return waresCodes
      .map(code => dataMap.get(code)) // Ищем по code и barcode
      .filter((ware: any) => ware !== undefined); // Исключаем undefined
  }

  filterWaresList(wares: WareInterface[], waresCodes: string[]): WareInterface[] {
    // Создаем map для быстрого доступа к элементам по waresid
    const dataMap = new Map<string, WareInterface>(wares.map((ware: WareInterface): [string, WareInterface] => [ware.waresid, ware]))
    return waresCodes
      .map(code => dataMap.get(code))  // находим элемент по code
      .filter((ware: WareInterface) => ware !== undefined) as WareInterface[]; // Исключаем undefined
  }
}
