import { observable, action, runInAction } from "mobx";
import { Observable } from "rxjs";

export abstract class BaseStore {

  @observable message: {text: string, type: MessageType}
  @observable loading = false

  protected _loadingMap = new Map()

  @action loadingOn(name: string = Math.random().toString()): () => void {
    this._loadingMap.set(name, true)
    const loadingOff = () => {
      this._loadingMap.delete(name)
      runInAction(() => this.loading = !!this._loadingMap.size)
    }
    setTimeout(loadingOff, 15000)
    this.loading = !!this._loadingMap.size
    return loadingOff
  }

  @action clearLoading() {
    this._loadingMap = new Map()
    this.loading = false
  }

  @action handleMessage(error: string|Error, type: MessageType = 'warn') {
    this.message = {
      text: error instanceof Error ? error.message : error,
      type: type
    };
    if (type === 'warn') {
      console.error(error)
    } else {
      console.log(this.message.text)
    }
  }

  request<T>(
    fn: () => Observable<T>,
    clbAction: (ans: Object) => void,
    clbErr: (err: Error) => void = null,
    onSpinner: boolean = true
  ) {
    let loadingOff = () => void 0;
    if (onSpinner) {
      loadingOff = this.loadingOn()
    }
    const clbActionWrapper = (x: Object) => {
      try {
        clbAction(x)
      } catch (e) {
        this.handleMessage(e)
        clbErr && clbErr(e)
      }
    }

    fn().subscribe(
      clbActionWrapper,
      e => {
        clbErr && clbErr(e)
        this.handleMessage(e)
        loadingOff();
      },
      () => loadingOff()
    )
  }
}
