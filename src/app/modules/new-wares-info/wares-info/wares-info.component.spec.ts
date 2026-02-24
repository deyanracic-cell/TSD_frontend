import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WaresInfoComponent } from './wares-info.component';

describe('WaresInfoComponent', () => {
  let component: WaresInfoComponent;
  let fixture: ComponentFixture<WaresInfoComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WaresInfoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WaresInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
