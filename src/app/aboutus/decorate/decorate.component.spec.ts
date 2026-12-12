import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DecorateComponent } from './decorate.component';

describe('DecorateComponent', () => {
  let component: DecorateComponent;
  let fixture: ComponentFixture<DecorateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DecorateComponent]
    });
    fixture = TestBed.createComponent(DecorateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
