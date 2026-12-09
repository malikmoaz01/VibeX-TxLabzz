export type Role = "USER" | "ADMIN";

export interface ServiceSummary {
  id: string;
  name: string;
  imageUrl: string;
  createdAt?: string;
  updatedAt?: string;
  enabledUserCount?: number;
}

export interface UserServiceAssignment {
  serviceId: string;
  enabled: boolean;
  service: ServiceSummary;
}

export interface PortalUser {
  id: string;
  role: Role;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  cnic: string;
  cnicFrontImage: string | null;
  cnicBackImage: string | null;
  preferredStartDate: string | null;
  preferredEndDate: string | null;
  membershipTerm: string | null;
  accessRequested: string | null;
  standardHours: string | null;
  startTime: string | null;
  endTime: string | null;
  createdAt: string;
  updatedAt: string;
  serviceAssignments?: UserServiceAssignment[];
}
