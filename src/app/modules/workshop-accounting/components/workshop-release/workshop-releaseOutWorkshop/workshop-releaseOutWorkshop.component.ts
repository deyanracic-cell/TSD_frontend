import {Component, OnInit} from "@angular/core";
import {EventEmitter, Output} from "@angular/core";
import {WorkshopAccountingDataService} from "../../../services/workshop-accounting-data.service";
import {IWorkshop, IWorkshopV2} from "../../../interfaces/workshop-accounting-api.interface";

@Component({
  selector: "app-shopaccountingOutworkshop",
  templateUrl: "./workshop-releaseOutWorkshop.component.html",
  styleUrls: ["./workshop-releaseOutWorkshop.component.css"],
})
export class WorkshopReleaseOutWorkshopComponent implements OnInit {
  @Output() clickWorkshop = new EventEmitter<string>();

  public _showWindow: boolean;
  public outWorkshop: IWorkshopV2[] = [];

  constructor(
    private dataService: WorkshopAccountingDataService,
  ) {}

  ngOnInit() {}

  public open(outWorkshop: IWorkshopV2[]): void {
    this._showWindow = true;
    if (this.dataService.waresID) {
      this.outWorkshop = this.getWorkshopList(outWorkshop);
    } else {
      this._showWindow = false;
    }
  }

  private getWorkshopList(outWorkshop: IWorkshopV2[]): IWorkshopV2[] {
    return outWorkshop.filter((workshop: IWorkshop) => workshop.id !== this.dataService.shopID);
  }

  public onSelectShop(id: string): void {
    this._showWindow = false;
    this.clickWorkshop.emit(id);
  }

  public onCancelClick(): void {
    this._showWindow = false;
  }
}
