import { Hash } from './hash.enum';
import { Lifetimes } from './lifetimes';

export interface HashInterface {
  useHash: Hash,
  lifetime?: Lifetimes|number
}

export class Presets {

    static defaultSettings: HashInterface = {
        useHash: null,
        lifetime: null
    };

    static settingsWithLocalStorage: HashInterface = {
        useHash: Hash.localStorage,
        lifetime: Lifetimes.Day
    };

    static settingsWithLocalStorageForWeek: HashInterface = {
        useHash: Hash.localStorage,
        lifetime: Lifetimes.Week
    };

    static settingsWithLocalStorageForMonth: HashInterface = {
        useHash: Hash.localStorage,
        lifetime: Lifetimes.Month
    };

    static settingsWithServiceStorage: HashInterface = {
        useHash: Hash.storageService
    };

    static settingsWithServiceStorageForQuotHor: HashInterface = {
        useHash: Hash.localStorage,
        lifetime: Lifetimes.QuartHour
    };
    static settingsWithServiceStorageForWorkDay: HashInterface = {
        useHash: Hash.localStorage,
        lifetime: Lifetimes.WorkDay
    }
}
