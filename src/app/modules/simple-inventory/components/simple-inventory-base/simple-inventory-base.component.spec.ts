import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SimpleInventoryBaseComponent } from './simple-inventory-base.component';

describe('SimpleInventoryBaseComponent', () => {
  let component: SimpleInventoryBaseComponent;
  let fixture: ComponentFixture<SimpleInventoryBaseComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SimpleInventoryBaseComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SimpleInventoryBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
