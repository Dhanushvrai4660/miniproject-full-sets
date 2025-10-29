export enum Role {
  LAND_OWNER = 'Land Owner',
  VERIFIER = 'Verifier',
}

export enum Page {
  LANDING,
  LOGIN,
  LAND_OWNER_DASHBOARD,
  VERIFIER_DASHBOARD,
  PROPERTY_REGISTRATION,
  REGISTRATION,
  SUBMISSION_SUCCESS,
  PROPERTY_DETAILS,
}

export enum PropertyStatus {
  PENDING = 'Pending Acceptance',
  VERIFIED = 'Accepted',
  REJECTED = 'Rejected',
}

export interface Document {
  name: string; // The type of document, e.g., "Sale Deed"
  fileName: string; // The name of the uploaded file, e.g., "sale_deed_final.pdf"
  fileContent: string; // The base64 data URL of the file content
  verified: boolean;
}

export interface Property {
  id: string;
  title: string;
  type: string;
  acquisitionType: string;
  surveyNumber: string;
  khataNumber: string;
  owner: string;
  userId: string;
  aadhaar: string;
  pan: string;
  location: string;
  blockchainHash?: string;
  block?: number;
  status: PropertyStatus;
  documents: Document[];
  rejectionReason?: string;
}

export interface User {
  name: string;
  role: Role;
  userId: string;
  password?: string;
}