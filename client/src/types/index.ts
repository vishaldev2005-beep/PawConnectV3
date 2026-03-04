export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'USER' | 'ADMIN';
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface StrayReport {
  id: string;
  caseId: string;
  description: string;
  imageUrl?: string;
  latitude: number;
  longitude: number;
  address?: string;
  status: 'PENDING' | 'VERIFIED' | 'IN_PROGRESS' | 'IN_MEDICAL_CARE' | 'RESCUED' | 'CLOSED';
  createdAt: string;
  updatedAt: string;
  reporterId: string;
  reporter?: { name: string; email: string; phone?: string };
  animalId?: string;
  animal?: Animal;
}

export interface Animal {
  id: string;
  name: string;
  breed?: string;
  estimatedAge?: string;
  gender?: string;
  weight?: number;
  color?: string;
  healthStatus?: string;
  description?: string;
  imageUrl?: string;
  status: 'AVAILABLE' | 'ADOPTION_PENDING' | 'ADOPTED' | 'IN_CARE';
  createdAt: string;
  updatedAt: string;
  adoptionApplications?: AdoptionApplication[];
}

export interface AdoptionApplication {
  id: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  address: string;
  reason: string;
  hasExperience: boolean;
  housingType?: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  animalId: string;
  animal?: Animal;
  applicantId: string;
  applicant?: { name: string; email: string };
}

export interface SurrenderRequest {
  id: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  dogName: string;
  dogBreed?: string;
  dogAge?: string;
  reason: string;
  imageUrl?: string;
  entryFee?: number;
  entryFeePaid: boolean;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
  createdAt: string;
  requesterId: string;
  requester?: { name: string; email: string; phone?: string };
}

export interface Donation {
  id: string;
  amount: number;
  currency: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  status: 'CREATED' | 'PAID' | 'FAILED';
  donorName?: string;
  donorEmail?: string;
  donorPhone?: string;
  message?: string;
  createdAt: string;
  donorId?: string;
  donor?: { name: string; email: string };
}

export interface Story {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImageUrl?: string;
  published: boolean;
  publishedAt?: string;
  createdAt: string;
}

export interface DashboardStats {
  reports: { total: number; pending: number; rescued: number };
  animals: { total: number; available: number; adopted: number };
  adoptions: { total: number; pending: number };
  surrenders: { total: number; pending: number };
  donations: { totalAmount: number; totalCount: number };
  stories: { published: number };
  recent: {
    reports: any[];
    adoptions: any[];
    donations: any[];
  };
}
