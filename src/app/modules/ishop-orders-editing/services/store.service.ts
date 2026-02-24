import {Injectable} from "@angular/core";

@Injectable()
export class StoreService {
  orderId: string;
  editingId: string;
  nonEditableItems: string[] = [];

  // order: Order;

  constructor() {
  }
}
