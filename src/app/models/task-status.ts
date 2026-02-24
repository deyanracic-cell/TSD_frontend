export enum TaskStatus {
  performed = 'PERFORMED',
  suspended = 'SUSPENDED',
  close = 'CLOSE',
  wait = 'WAIT',
  preparation = 'PREPARATION',
  recheck = 'RECHECK',
  cancel = 'CANCEL',
  done = 'DONE',
}

export const TaskStatusRus: Record<TaskStatus, string> = {
  [TaskStatus.performed]: 'Выполняется',
  [TaskStatus.suspended]: 'Приостановлен',
  [TaskStatus.close]: 'Закрыт',
  [TaskStatus.wait]: 'Ожидает',
  [TaskStatus.preparation]: 'Подготавливается',
  [TaskStatus.recheck]: 'Перепроверяем',
  [TaskStatus.cancel]: 'Отмененный',
  [TaskStatus.done]: 'Завершено'
};
