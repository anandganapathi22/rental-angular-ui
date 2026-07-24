export interface Location {
  hertzLocationCode: string;
  displayName: string;
  timeZone: string;
}

export type LocationRequest = Location;

export interface SuccessResponse<T> {
  message: string;
  data: T;
}
