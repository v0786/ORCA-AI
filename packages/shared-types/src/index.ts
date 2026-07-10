export type UserAccountType = 'partner' | 'business' | 'ops' | 'admin';

export type AccountStatus = 'active' | 'pending' | 'suspended' | 'inactive';

export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export type ReviewStatus = 'pending' | 'approved' | 'needsReview' | 'rejected';

export type ShiftStatus =
  | 'draft'
  | 'published'
  | 'eligible'
  | 'inProgress'
  | 'completed'
  | 'cancelled'
  | 'noShow';

export type BookingStatus =
  | 'requested'
  | 'confirmed'
  | 'declined'
  | 'checkedIn'
  | 'checkedOut'
  | 'settled';

export interface UserSummary {
  id: string;
  name: string;
  role: UserAccountType;
  status: AccountStatus;
  verification: VerificationStatus;
  createdAt: string;
}

export interface ShiftSummary {
  id: string;
  title: string;
  status: ShiftStatus;
  startTime: string;
  endTime: string;
  location?: string;
  postedAt: string;
}

export interface DocumentMetadata {
  id: string;
  type: string;
  status: VerificationStatus;
  uploadedAt: string;
  reviewerNotes?: string;
}
