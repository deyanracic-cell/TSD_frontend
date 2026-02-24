import {Component, Inject, OnInit} from '@angular/core';
import { IRack, ISite } from '../../../../models/filters';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { PrintPriceTagStoreService } from '../../../../stores/print-price-tag-store.service';
import { SelectionModel } from '@angular/cdk/collections';

@Component({
  selector: 'app-print-price-tag-filter-site',
  templateUrl: './print-price-tag-filter-site.component.html',
  styleUrls: ['./print-price-tag-filter-site.component.scss']
})
export class PrintPriceTagFilterSiteComponent implements OnInit {

  constructor(private matDialogRef: MatDialogRef<PrintPriceTagFilterSiteComponent>,
              @Inject(MAT_DIALOG_DATA) public selection: SelectionModel<ISite>,
              public store: PrintPriceTagStoreService) {
  }

  ngOnInit() {
  }

  compareFunction = (o1: ISite, o2: ISite) => o1.siteBarcode === o2.siteBarcode;

  clearFilter() {
    this.store.clearSelected('sites');
    this.matDialogRef.close(true)
  }

  choseFilter() {
    this.store.setSelectedSite(...this.selection.selected);
    this.matDialogRef.close(true);
  }


  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected(rack: IRack): boolean {
    return rack.sites.every(site => this.selection.isSelected(site));
  }

  isOneSelected(rack: IRack): boolean {
    return rack.sites.some(site => this.selection.isSelected(site));
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle(rack: IRack) {
    this.isAllSelected(rack) ? rack.sites.forEach(s => this.selection.deselect(s))
      : rack.sites.forEach(s => this.selection.select(s));
  }

  toggle(checkbox) {
    this.selection.toggle(checkbox.option.value);
  }

}
