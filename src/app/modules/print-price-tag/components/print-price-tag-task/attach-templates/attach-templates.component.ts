import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { ITemplate, ITemplateGroup } from '../../../models/template';
import { SelectionModel } from '@angular/cdk/collections';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';

@Component({
  selector: 'app-attach-templates',
  templateUrl: './attach-templates.component.html',
  styleUrls: ['./attach-templates.component.scss']
})
export class AttachTemplatesComponent implements OnInit {
  selection: SelectionModel<ITemplateGroup> = new SelectionModel<ITemplateGroup>(true);

  constructor(
    public dialogRef: MatDialogRef<AttachTemplatesComponent>,
    @Inject(MAT_DIALOG_DATA) public data:
      { templates: ITemplateGroup[], isViewCount: boolean } = { templates: [], isViewCount: false },
  ) { }

  ngOnInit() {
  }

  attachTemplates() {
    this.dialogRef.close(this.selection.selected.map(template => {
      return {
        "guid": template.guid,
        "count": template.count
      }
    }));
  }

}
