import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Trip } from '../models/trip.model';

import { TripDataService } from './trip-data';

describe('TripDataService', () => {
  let service: TripDataService;
  let httpTesting: HttpTestingController;
  const mockTrip = new Trip({
    order: 1,
    code: 'gale-reef',
    name: 'Gale Reef',
    image: 'reef1.jpg',
    alt: 'Gale Reef',
    date: 'March 10, 2026',
    summary: 'A calm reef trip with clear water.',
    description: 'A simple test description.',
    details: 'A simple test detail.',
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TripDataService, provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
    service = TestBed.inject(TripDataService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('loads trips from the API', () => {
    let actualTrips: Trip[] = [];

    service.getTrips().subscribe((trips) => {
      actualTrips = trips;
    });

    const request = httpTesting.expectOne('/api/trips');
    expect(request.request.method).toBe('GET');
    request.flush([mockTrip]);

    expect(actualTrips.length).toBe(1);
    expect(actualTrips[0].code).toBe('gale-reef');
  });

  it('posts a trip to the API', () => {
    let createdTrip: Trip | undefined;

    service.addTrip(mockTrip).subscribe((trip) => {
      createdTrip = trip;
    });

    const request = httpTesting.expectOne('/api/trips');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.code).toBe('gale-reef');
    request.flush(mockTrip);

    expect(createdTrip?.name).toBe('Gale Reef');
  });
});
