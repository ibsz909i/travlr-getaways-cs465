import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Trip } from '../../models/trip.model';

import { TripCard } from './trip-card';

describe('TripCard', () => {
  let component: TripCard;
  let fixture: ComponentFixture<TripCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TripCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput(
      'trip',
      new Trip({
        order: 1,
        code: 'gale-reef',
        name: 'Gale Reef',
        image: 'reef1.jpg',
        alt: 'Gale Reef',
        date: 'March 10, 2026',
        summary: 'A calm reef trip with clear water.',
        description: 'Description',
        details: 'Details',
      })
    );
    fixture.detectChanges();
  });

  it('renders trip details from mock data', () => {
    expect(component).toBeTruthy();
    const cardElement: HTMLElement = fixture.nativeElement;
    expect(cardElement.textContent).toContain('Gale Reef');
    expect(cardElement.textContent).toContain('gale-reef');
  });
});
