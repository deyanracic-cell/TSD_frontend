import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { PrintPriceTagService } from '../../services/print-price-tag.service';
import { ITemplateGroup, ITemplateTask } from '../../models/template';
import { SelectionModel } from '@angular/cdk/collections';
import { IAction } from '../../models/action';
import { PrintPriceTagStoreService } from '../../stores/print-price-tag-store.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';

@Component({
  selector: 'app-print-price-tag-template',
  templateUrl: './print-price-tag-template.component.html',
  styleUrls: ['./print-price-tag-template.component.scss']
})
export class PrintPriceTagTemplateComponent implements OnInit {

  selection: SelectionModel<ITemplateGroup> = new SelectionModel<ITemplateGroup>(true);
  defaultTemplates: ITemplateGroup[] = [];

  constructor(public dialogRef: MatDialogRef<PrintPriceTagTemplateComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      action: IAction,
      templates: { templateGroup: ITemplateGroup[], settedTemplates: ITemplateTask[] },
      all: boolean
    },
    private service: PrintPriceTagService,
    private store: PrintPriceTagStoreService,
    private sms: SystemMessageService) {
  }

  ngOnInit() {
    const templates = this.store.fetchTemplates(this.data.templates.templateGroup)
    templates.forEach(t => {
      this.data.templates.settedTemplates[0].templates.filter(taskTemplate => {
        if (t.guid === taskTemplate.template) {
          if (taskTemplate.default) {
            this.defaultTemplates = this.data.templates.templateGroup.filter(
              templ => templ.guid === taskTemplate.template && taskTemplate.default
            )
          }
          return true;
        }
      })
    })
  }

  attachTemplates() {
    if (this.selection.selected.length) {
      this.dialogRef.close({ templates: this.selection.selected, action: 'attach' })
    } else {
      this.sms.systemErrorMessage = 'Нельзя удалить все форматы.\n' +
        'Отметьте нужные форматы и нажмите Применить – данные по форматам отредактируются.  \n' +
        'Или нажмите клавишу Отмена – форматы не изменятся.'
    }
  }

  detachTemplates() {
    this.dialogRef.close({ templates: this.data.templates.settedTemplates, action: 'detach' })
  }

  toggle(checkbox) {
    this.selection.toggle(checkbox.option.value);
  }

}


