/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { GateQueueModalComponent } from './gate-queue-modal.component';

describe('GateQueueModalComponent', () => {
  let component: GateQueueModalComponent;
  let fixture: ComponentFixture<GateQueueModalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GateQueueModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GateQueueModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
