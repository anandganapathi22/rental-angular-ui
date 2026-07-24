export interface StallDetail {
  customerName: string;
  stall: string;
  id: string;
  locationCode: string;
  oneClub: string;
  ra: string;
  arrivalDate: string;
  arrivalTime: string;
  createdDateTime: string;
  updatedDateTime: string;
  identifier: string;
}

export type RentalAction = 'add' | 'update' | 'delete';

export interface RentalChangeRequest {
  action: RentalAction;
  customerName: string;
  stall: string;
  oneClub: string;
  ra: string;
  arrivalDate: string;
  arrivalTime: string;
}
