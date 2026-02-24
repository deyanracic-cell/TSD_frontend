import {
  BrowserModule,
  HammerGestureConfig,
  HAMMER_GESTURE_CONFIG,
} from "@angular/platform-browser";
import { NgModule } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { HttpModule } from "@angular/http";
import { HashLocationStrategy, LocationStrategy } from "@angular/common";

import "hammerjs";
import { AppComponent } from "./app.component";
import { routing } from "./common/app.routes";

import { CustomMaterialModule } from "./modules/custom-material/custom-material.module";

import { SharedModule } from "./modules/shared/shared.module";
import { PageNotFoundModule } from "./modules/page-not-found/page-not-found.module";
import {
  BrowserAnimationsModule,
  NoopAnimationsModule,
} from "@angular/platform-browser/animations";

export class CustomHammerConfig extends HammerGestureConfig {
  overrides = <any>{
    pinch: { enable: false },
    rotate: { enable: false },
  };
}

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    FormsModule,
    HttpModule,
    PageNotFoundModule,

    routing,

    CustomMaterialModule,
    SharedModule.forRoot(),
    NoopAnimationsModule,
  ],
  providers: [
    { provide: LocationStrategy, useClass: HashLocationStrategy },
    { provide: HAMMER_GESTURE_CONFIG, useClass: CustomHammerConfig },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
