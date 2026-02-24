import {Injectable} from "@angular/core";
import {BehaviorSubject} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class SimpleInventoryStatusService {
  private statusInventorySource = new BehaviorSubject<string>('');
  statusInventory$ = this.statusInventorySource.asObservable();

  setStatus(status: string) {
    this.statusInventorySource.next(status);
  }

  getStatus(): string {
    return this.statusInventorySource.value;
  }
}
