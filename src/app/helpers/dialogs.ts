import { MatDialog } from "@angular/material"
import { ModalWinComponent } from "app/modules/shared/components/modal-window/modal-win.component"
import { Observable } from "rxjs"

/**
   * Обертка для создания диалога выбора Да/Нет.
   * @param title заголовок диалога.
   * @param content текст диалога.
   * @param height высота элемента диалога.
   * @param width  ширина элемента диалога.
   * @returns {Observable} подписка на завершение диалога.
   */
export function openDialogYesNo(dialog: MatDialog, title: string, content: string, height = '220px', width = '400px'): Observable<any> {
  const dialogRef = dialog.open(
    ModalWinComponent,
    {
      height: height,
      width: width
    }
  )
  dialogRef.componentInstance.title = title
  dialogRef.componentInstance.content = content
  return dialogRef.afterClosed()
}
