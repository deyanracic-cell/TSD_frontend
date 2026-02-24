/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { GateQueueComponent } from './gate-queue.component';

describe('GateQueueComponent', () => {
  let component: GateQueueComponent;
  let fixture: ComponentFixture<GateQueueComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GateQueueComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GateQueueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
