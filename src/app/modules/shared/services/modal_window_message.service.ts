import { Injectable } from '@angular/core'

import { MatDialog } from '@angular/material'
import { ModalWinComponent } from  "../components/modal-window/modal-win.component"


@Injectable()
export class MessageService {

  constructor(
    private dialog: MatDialog
  ) {}

  dismiss: Function = Function();

  openDialog(title, content, callbackY:Function=null, callbackN:Function=null, size:{height, width}=null) {
    let dialogRef = this.dialog.open(ModalWinComponent,
      {
        height: size? size.height : '200px',
        width: size? size.width: '400px',
      }
    );
    dialogRef.componentInstance.title = title;
    dialogRef.componentInstance.content = content;
    this.dismiss = () => dialogRef.close();
    dialogRef.afterClosed().subscribe(answer => {
      if(answer && callbackY) {
        callbackY()
      }
      if (!answer && callbackN) {
        callbackN()
      }
    })
  }

  openMessage(title, content, size:{height, width}=null) {
    let dialogRef = this.dialog.open(ModalWinComponent,
      {
        height: size? size.height : '200px',
        width: size? size.width: '400px',
      }
    );
    this.dismiss = () => dialogRef.close();
    dialogRef.componentInstance.title = title;
    dialogRef.componentInstance.content = content;
    dialogRef.componentInstance.buttonNone = true
  }
}
