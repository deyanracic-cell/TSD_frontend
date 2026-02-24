import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteByMarkComponent } from './delete-by-mark.component';

describe('DeleteByMarkComponent', () => {
  let component: DeleteByMarkComponent;
  let fixture: ComponentFixture<DeleteByMarkComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DeleteByMarkComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DeleteByMarkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
