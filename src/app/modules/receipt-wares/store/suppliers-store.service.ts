import {Injectable} from '@angular/core';
import {ISupplier} from "../models/suppliers-models";

@Injectable({
  providedIn: 'root'
})
export class SuppliersStoreService {
  _foundSuppliers: ISupplier[] = []

  get foundSuppliers(): ISupplier[] {
    return this._foundSuppliers
  }

  set foundSuppliers(foundSuppliers: ISupplier[]) {
    this._foundSuppliers = foundSuppliers
  }
}
