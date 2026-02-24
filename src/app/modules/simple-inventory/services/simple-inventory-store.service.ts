import { Injectable } from '@angular/core'
import { IBarcodeInfoWare } from '../interfaces/simple-inventory-api.interface';
import { IProduct } from '../interfaces/simple-inventory.interface';

@Injectable({
  providedIn: 'root'
})
export class SimpleInventoryStore {

  recalculationId = ''          // id для работы с содержимым документом "Пересчет товаров"
  taskId = ''                   // id для работы с заданием (различается с id пересчета)
  taskNumber = ''
  scannedWare: IBarcodeInfoWare = null
  products: IProduct[] = []

  constructor() {}

}
