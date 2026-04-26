export class Trip {
  _id?: string;
  order = 1;
  code = '';
  name = '';
  image = '';
  alt = '';
  date = '';
  summary = '';
  description = '';
  details = '';

  constructor(values?: Partial<Trip>) {
    Object.assign(this, values);
  }
}
