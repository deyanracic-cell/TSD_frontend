import { Injectable } from '@angular/core';

@Injectable()
export class NewBarcodeTypes {
    public static wares      = 'WARES';
    public static pallet     = 'PALLET';
    public static site       = 'SITE';
    public static priceList  = 'PRICETAG';
    public static box        = 'BOX';
    public static mark       = 'MARK';
    public static mark2018   = 'MARK2018';
    public static mark_2018  = 'MARK_2018';
    public static markFSM    = 'MARK_FSM';
    public static markEM     = 'MARK_EM';
    public static markAM     = 'MARK_AM';
    public static none       = 'NONE';
    public static controlMark = 'CONTROLMARK';

    public static isWares(barcodeType: string): boolean {
      return NewBarcodeTypes.wares.toLowerCase() === barcodeType.toLowerCase();
    }

    public static isPallet(barcodeType: string): boolean {
      return NewBarcodeTypes.pallet.toLowerCase() === barcodeType.toLowerCase();
    }
}
