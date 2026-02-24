import { Component, Input, Output, EventEmitter, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { Interface } from '../../../helpers/soft-cheque-generation.models';
import { MatDialog } from '@angular/material';

@Component({
  selector: 'app-soft-cheque-generation-interfaces-list',
  templateUrl: './soft-cheque-generation-interfaces-list.component.html',
  styleUrls: ['./soft-cheque-generation-interfaces-list.component.css']
})
export class SoftChequeGenerationInterfacesListComponent implements OnInit {

  @Input() interfaces: Interface[];
  @Output() deleteInterface = new EventEmitter();
  @Output() editInterface = new EventEmitter();
  @Output() pickInterface = new EventEmitter();
  @ViewChild('confirmation') confirmationTemplate: TemplateRef<any>;

  constructor(private dialog: MatDialog) { }

  ngOnInit() {
  }

  clickInterface(ifc: Interface) {
    this.pickInterface.emit(ifc);
  }

  clickEdit(ifc: Interface): void {
    this.editInterface.emit(ifc);
    event.stopPropagation();
  }

  clickDelete(ifc: Interface): void {
    const dialog = this.dialog.open(this.confirmationTemplate, {data: ifc});
    dialog.afterClosed().subscribe(answer => answer && this.deleteInterface.emit(ifc));
    event.stopPropagation();
  }
}
