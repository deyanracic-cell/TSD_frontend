/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PalletInventoryBeginComponent } from './pallet-inventory-begin.component';

describe('PalletInventoryBeginComponent', () => {
  let component: PalletInventoryBeginComponent;
  let fixture: ComponentFixture<PalletInventoryBeginComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PalletInventoryBeginComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PalletInventoryBeginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
