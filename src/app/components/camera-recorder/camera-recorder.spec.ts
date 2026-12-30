import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CameraRecorder } from './camera-recorder';

describe('CameraRecorder', () => {
  let component: CameraRecorder;
  let fixture: ComponentFixture<CameraRecorder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CameraRecorder],
    }).compileComponents();

    fixture = TestBed.createComponent(CameraRecorder);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
