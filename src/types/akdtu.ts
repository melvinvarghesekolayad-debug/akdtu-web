export type ServiceCategoryKey =
  | 'ALL'
  | 'DTH'
  | 'AIRFIBER'
  | 'CCTV'
  | 'ELECTRONICS'
  | 'ELECTRICAL'
  | 'OTHER';

export type SkillCategoryKey = Exclude<ServiceCategoryKey, 'ALL'>;

export interface ServiceCategoryDef {
  key: ServiceCategoryKey;
  label: string;
  shortLabel: string;
  description: string;
}

export const SERVICE_CATEGORIES: ServiceCategoryDef[] = [
  {
    key: 'ALL',
    label: 'All Technicians',
    shortLabel: 'All',
    description: 'Every verified AKDTU technician across Kerala',
  },
  {
    key: 'DTH',
    label: 'DTH Installation & Service',
    shortLabel: 'DTH',
    description: 'Tata Play, Airtel, Sun Direct, Dish TV, d2h, DD Free Dish',
  },
  {
    key: 'AIRFIBER',
    label: 'AirFiber Installation & Support',
    shortLabel: 'AirFiber',
    description: 'Jio AirFiber, Airtel AirFiber alignment & router setup',
  },
  {
    key: 'CCTV',
    label: 'CCTV & Security Systems',
    shortLabel: 'CCTV',
    description: 'IP cameras, DVR/NVR setup, remote mobile viewing',
  },
  {
    key: 'ELECTRONICS',
    label: 'TV & Electronics Repair',
    shortLabel: 'Electronics',
    description: 'LED/Smart TV panels, set-top boxes, home audio & inverters',
  },
  {
    key: 'ELECTRICAL',
    label: 'Electrical & Wiring Works',
    shortLabel: 'Electrical',
    description: 'House wiring, earthing, stabilizers, DB & surge protection',
  },
  {
    key: 'OTHER',
    label: 'Other Technical Services',
    shortLabel: 'Other',
    description: 'Intercom, Wi-Fi mesh, smart locks & antenna masts',
  },
];

export const SKILL_CATEGORIES: ServiceCategoryDef[] = SERVICE_CATEGORIES.filter(
  (c) => c.key !== 'ALL'
);

export const KERALA_DISTRICTS = [
  'Thiruvananthapuram',
  'Kollam',
  'Pathanamthitta',
  'Alappuzha',
  'Kottayam',
  'Idukki',
  'Ernakulam',
  'Thrissur',
  'Palakkad',
  'Malappuram',
  'Kozhikode',
  'Wayanad',
  'Kannur',
  'Kasaragod',
] as const;

export type KeralaDistrict = (typeof KERALA_DISTRICTS)[number];

export interface Technician {
  id: string;
  userId: string;
  unionId: string;
  name: string;
  district: string;
  town: string;
  pincode: string;
  serviceArea: string;
  phone: string;
  whatsapp: string;
  primarySkill: string;
  categories: string[];
  available: boolean;
  verified: boolean;
  photoKey: string;
  experienceYears: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ServiceRequestStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export interface ServiceRequest {
  id: string;
  userId: string;
  customerName: string;
  phone: string;
  district: string;
  townLandmark: string;
  serviceCategory: SkillCategoryKey | string;
  issueDetails: string;
  status: ServiceRequestStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type NoticePriority = 'NORMAL' | 'IMPORTANT';

export interface UnionNotice {
  id: string;
  title: string;
  body: string;
  scope: string;
  priority: NoticePriority;
  authorUid: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UnionUser {
  id?: string;
  userId: string;
  displayName: string;
  email: string;
  photoUrl: string;
  role: 'MEMBER' | 'ADMIN';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminRecord {
  id?: string;
  userId: string;
  note: string;
  createdAt?: unknown;
}

export type AppRoute = '/' | '/member' | '/admin' | '/privacy';
