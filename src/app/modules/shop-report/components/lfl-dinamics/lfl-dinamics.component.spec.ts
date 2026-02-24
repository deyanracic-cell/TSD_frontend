import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LflDinamicsComponent } from './lfl-dinamics.component';

describe('LflDinamicsComponent', () => {
  let component: LflDinamicsComponent;
  let fixture: ComponentFixture<LflDinamicsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LflDinamicsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LflDinamicsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
