import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class SelectTaskServicec {

  taskNumber = ''
  revaluationSecondGradeNumber = ''

  get getInfTask(): string {
    return this.taskNumber
  }
  set selectTask( taskNumber: string){
    this.taskNumber = taskNumber
  }

  get getRevaluationSecondGrade(): string {
    return this.revaluationSecondGradeNumber
  }
  set selectRevaluationSecondGrade(revaluationSecondGradeNumber: string) {
    this.revaluationSecondGradeNumber = revaluationSecondGradeNumber
  }
}
