import { TaskStatus } from "app/models/task-status";
import { Observable } from "rxjs";
import { DocumentTask, HttpDocumentTask, HttpFoundDocuments, HttpWares, Ware } from "../models/write-off-marks.models";

export interface WriteOffMarksApi {
  findTask(): Observable<HttpFoundDocuments>;
  createTask(): Observable<HttpDocumentTask>;
  setTaskStatus(task: DocumentTask, status: TaskStatus): Observable<HttpDocumentTask>;

  getTaskWares(task: DocumentTask): Observable<HttpWares>;
  addMark(task: DocumentTask, mark: string): Observable<HttpWares>;
  delWare(task: DocumentTask, ware: Ware): Observable<HttpWares>;
  delMark(task: DocumentTask, ware: Ware, mark: string): Observable<HttpWares>;
}
