export interface LatLng {
  lat: number;
  lng: number;
}

/** Turns a one-line US address into coordinates, or undefined when there's no match. */
export type Geocoder = (oneLineAddress: string) => Promise<LatLng | undefined>;
