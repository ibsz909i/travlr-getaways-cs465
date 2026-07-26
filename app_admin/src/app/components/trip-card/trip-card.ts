import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Trip } from '../../models/trip.model';

@Component({
  selector: 'app-trip-card',
  imports: [RouterLink],
  templateUrl: './trip-card.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './trip-card.css',
})
export class TripCard {
  readonly trip = input.required<Trip>();
  readonly deleteTrip = output<string>();

  protected imagePath() {
    return `/images/${this.trip().image}`;
  }

  protected onDelete() {
    this.deleteTrip.emit(this.trip().code);
  }
}
