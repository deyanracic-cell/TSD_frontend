/**
 * Created by golushko.p on 26.01.2018.
 */
export class BannedList {
  public static banned_list: Array<string> = [
    'Инвентаризация алкоголя (новая)',
    'Контрольная инвентаризация',
    'Инвентаризация с СПВС'
  ];
  public static banned_types: Array<string> = [
    'INVENTORYCONTROL',
    'INVENTORYSPVS'
  ];
}
