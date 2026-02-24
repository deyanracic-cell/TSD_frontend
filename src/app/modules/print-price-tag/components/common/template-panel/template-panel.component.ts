import { Component, Input, OnInit } from '@angular/core';
import { ITemplate, ITemplateGroup } from "../../../models/template";
import { SelectionModel } from "@angular/cdk/collections";
import { NumericInputModalComponent } from '../numeric-input-modal/numeric-input-modal.component';
import { MatDialog } from '@angular/material/';

@Component({
  selector: 'app-template-panel',
  templateUrl: './template-panel.component.html',
  styleUrls: ['./template-panel.component.css']
})
export class TemplatePanelComponent implements OnInit {

  @Input() templates: ITemplateGroup[];
  @Input() selection: SelectionModel<ITemplateGroup> = new SelectionModel<ITemplateGroup>(true);
  @Input() isViewCount: boolean;


  constructor(
    private dialog: MatDialog,
  ) { }

  ngOnInit() { }

  openNumericCalcul(template: ITemplateGroup) {
    const dialogRef = this.dialog.open(NumericInputModalComponent, {
      data: { defaultValue: template.count ? template.count : 1, format: template.name },
      minWidth: '100vw'
    });

    return dialogRef.afterClosed()
  }

  setCount(template: ITemplateGroup) {
    this.openNumericCalcul(template).subscribe((value) => {
      if (value) {
        this.templates.forEach((templateGroup) => {
          const temp = templateGroup.rows.find((item) => item.guid === template.guid)
          if (temp) {
            temp.count = value
          }
        })
      }
    })
  }

  toggle(checkbox) {
    this.selection.toggle(checkbox);
  }


}
