import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SofaSectionComponent } from './sofa-section.component';

describe('SofaSectionComponent', () => {
  let component: SofaSectionComponent;
  let fixture: ComponentFixture<SofaSectionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SofaSectionComponent]
    });
    fixture = TestBed.createComponent(SofaSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
