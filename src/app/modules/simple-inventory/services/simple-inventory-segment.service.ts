import {Injectable} from "@angular/core";
import {BehaviorSubject} from "rxjs";
import {SegmentCode} from "../interfaces/simple-inventory-api.interface";

@Injectable({
  providedIn: 'root'
})
export class SimpleInventorySegmentService {
  private segmentInventorySource = new BehaviorSubject<SegmentCode[]>([]);
  segmentInventory$ = this.segmentInventorySource.asObservable();

  setSegment(segment: SegmentCode[]) {
    this.segmentInventorySource.next(segment);
  }
}
