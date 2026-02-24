/**
 * Created by golushko.p on 06.02.2018.
 */
let instance = null;
export class TrustTask {
  // public goods_to_scan: Array<Object> = [];
  // public t_documents: Array<Object> = [];
  public products_to_scan: Array<Object> = [];
  public picked_partner: Object;
  public guid: string;
  public status: string;
  public num: string;

  constructor(task = {}) {
    if (instance) {
      return instance
    } else {
      instance = this;
      this.guid = task['guid'];
      this.status = task['status'] || null;
      this.num = task['num'];
      this.picked_partner = task['partner'];
      return this
    }
  }

  public kill() {
    instance = null;
  }
}
