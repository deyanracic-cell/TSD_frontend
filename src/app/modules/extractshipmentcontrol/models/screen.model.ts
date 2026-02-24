import { Type } from "@angular/core";

export interface Screen {
  goBack(): void,
  setScreen(screen: Type<any>): void
}