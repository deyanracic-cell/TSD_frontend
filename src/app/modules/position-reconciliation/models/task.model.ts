import { TaskStatus } from "app/models/task-status";
import { Box } from "./box.model"
import { observable, action } from "mobx";
import { ObservableArray } from "mobx/lib/types/observablearray"

interface IVerification {
  completed: boolean
  error: boolean
  result: string
}

export class Task {

  guid: string
  name: string
  num: string
  status: TaskStatus

  verification: IVerification

  @observable boxes: ObservableArray<Box>|any = []

  constructor({guid, name, num, status, verification, boxes = []}) {
    [
      this.guid,
      this.name,
      this.num,
      this.status,
      this.verification
    ] = [
      guid,
      name,
      num,
      status,
      <IVerification>verification
    ]
    this.setStatus(status)
    this.setBoxes(boxes)
    console.log("this.task",this)
  }

  @action setBoxes(boxes: any[] = []) {
    this.boxes = boxes.map(x => new Box(x))
  }

  @action addBox(box: any) {
    const _box = new Box(box)
    const boxes = [].concat(this.boxes.$mobx.values)
    _box.id = boxes.length + 1
    boxes.push(_box)
    this.boxes = boxes
  }

  isVerify(): boolean {
    return (this.boxes.length > 0 && this.verification.completed && !Boolean(this.boxes.find(({isVerify}) => isVerify)))
  }

  isProcecced(): boolean {
    return !Boolean(this.boxes.find(({isProcessed}) => !isProcessed)) || this.verification.completed
  }

  isSelected(): boolean {
    return Boolean(this.boxes.find(({isSelected, isVerify}) => !isVerify && isSelected))
  }

  @action setStatus(status: string) {
    try {
      const [_status, name] = Object.entries(TaskStatus).find(([k, v]) => v === status.toUpperCase())
      this.status = TaskStatus[_status];
    } catch (e) {
      throw ReferenceError(`status ${status}, not found!`);
    }
  }

}
