// src/types/database.ts
// تعريفات البيانات لنظام ربط أصحاب السيارات بالميكانيكيين

export type UserRole = 'admin' | 'mechanic';

export type MechanicStatus = 'pending' | 'approved' | 'suspended';

export type RequestStatus =
  | 'new'
  | 'confirmed'
  | 'tow_to_mechanic'
  | 'at_mechanic'
  | 'quote_given'
  | 'in_repair'
  | 'ready'
  | 'tow_to_customer'
  | 'delivered'
  | 'completed'
  | 'cancelled';

export type CommissionStatus = 'unbilled' | 'billed' | 'paid';

export type ActorType = 'customer' | 'admin' | 'mechanic' | 'driver' | 'system';

export type RatingIssue = 'late' | 'overpriced' | 'poor_quality' | 'damage' | 'rude';

export interface City {
  id: string;
  name_ar: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string; // auth.users id
  role: UserRole;
  full_name: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface Mechanic {
  id: string;
  profile_id: string;
  shop_name: string;
  owner_name: string;
  phone: string;
  whatsapp: string;
  city_id: string;
  address: string;
  lat: number | null;
  lng: number | null;
  specialties: string[];
  years_experience: number;
  description: string;
  status: MechanicStatus;
  avg_rating: number;
  ratings_count: number;
  notes_admin: string | null;
  created_at: string;
  updated_at: string;
}

export interface TowCompany {
  id: string;
  name: string;
  contact_name: string;
  phone: string;
  whatsapp: string;
  city_id: string;
  is_active: boolean;
  notes_admin: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceRequest {
  id: string;
  public_token: string;
  driver_token: string;
  
  // Customer details
  customer_name: string;
  customer_phone: string;
  pickup_address: string;
  pickup_lat: number | null;
  pickup_lng: number | null;
  pickup_notes: string | null;
  
  // Car details
  car_make: string;
  car_model: string;
  car_year: number | null;
  plate_number: string | null;
  problem_description: string;
  can_drive: boolean;
  
  city_id: string;
  
  // Assignments
  mechanic_id: string | null;
  tow_company_id: string | null;
  
  // Pricing
  tow_fee_total: number;
  tow_fee_paid: boolean;
  estimated_repair_price: number | null;
  final_repair_price: number | null;
  
  // Commission
  commission_amount: number;
  commission_status: CommissionStatus;
  
  status: RequestStatus;
  terms_accepted_at: string;
  cancel_reason: string | null;
  
  created_at: string;
  updated_at: string;
}

export interface RequestEvent {
  id: string;
  request_id: string;
  actor_type: ActorType;
  actor_id: string | null;
  event_type: string;
  status_from: RequestStatus | null;
  status_to: RequestStatus | null;
  note: string | null;
  created_at: string;
}

export interface Rating {
  id: string;
  request_id: string;
  mechanic_id: string;
  score: number;
  comment: string | null;
  issues: RatingIssue[];
  created_at: string;
}

export interface Settings {
  id: number;
  default_commission_amount: number;
  default_tow_fee: number;
  tow_fee_by_zone: Record<string, number>;
  min_ratings_for_review: number;
  low_rating_threshold: number;
  terms_text: string;
  support_phone: string;
  created_at: string;
  updated_at: string;
}
