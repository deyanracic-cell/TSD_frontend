import { Injectable } from '@angular/core';
import { OrderReturn } from '../interfaces/order-return.interface';

@Injectable()
export class StoreService {

  orderReturn: OrderReturn;
  nonReturnableItemsCode: string[] = []

  constructor() { }
}
