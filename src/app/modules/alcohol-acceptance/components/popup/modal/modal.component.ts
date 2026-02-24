import { 
  Component, OnInit, Inject, ViewChild, 
  ViewContainerRef, ComponentRef, ComponentFactoryResolver 
} from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material";
import { Type } from '@angular/compiler/src/core';

interface IParamsModal {
  title: string,
  buttonClose?: boolean,
  disableClose?: boolean,
  component: Type,
}

@Component({
  selector: 'alcohol-acceptance-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.css'],
})
export class ModalComponent implements OnInit {

  @ViewChild('componentContainer', {read: ViewContainerRef}) viewContainer: ViewContainerRef;
  private _componentRef: ComponentRef<any>;
  private _instance: any;

  constructor(
    public dialogRef: MatDialogRef<ModalComponent>,
    public viewContainerRef: ViewContainerRef,
    private resolver: ComponentFactoryResolver,
    @Inject(MAT_DIALOG_DATA) public data: IParamsModal
  ) { }

  ngOnInit() {
    this.dialogRef.disableClose = this.data.disableClose || false;
    this.initComponent(this.data.component);
  }

  initComponent(component: Type) {
    const factory = this.resolver.resolveComponentFactory(component);
    this.destroy();
    this._componentRef = this.viewContainer.createComponent(factory, null, this.viewContainer.injector);
    this._instance = this._componentRef.instance;
    this._instance["closeModal"] = () => this.dialogRef.close();
    this._instance["changeModalComponent"] = (_component: Type) => this.initComponent(_component);
  }

  destroy() {
    this._componentRef && this._componentRef.destroy();
    this.viewContainer && this.viewContainer.remove(0);
  }

}
