export type Role = "Admin" | "Operator" | "User";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  image: string | null;
  phone: string | null;
  bio: string | null;
  isActive: boolean;
  googleConnected?: boolean;
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  image: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Clinic {
  id: string;
  name: string;
  address: string;
  location: string | null;
  phone: string | null;
  description: string | null;
  image: string | null;
  coordinates: { type: "Point"; coordinates: [number, number] } | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DoctorDepartmentSummary {
  id: string;
  name: string;
  slug: string;
}

export interface DoctorClinicSummary {
  id: string;
  name: string;
  location: string | null;
  address: string;
}

export interface Doctor {
  id: string;
  userId?: string;
  fullName: string;
  departmentId: string | null;
  specialization: string;
  qualifications: string[];
  experience: number;
  licenseNumber?: string | null;
  licenseDocument?: string | null;
  bio: string | null;
  consultationFee: number;
  clinicIds: string[];
  location: string | null;
  languages: string[];
  rating: number;
  totalReviews: number;
  verificationStatus: "Pending" | "Approved" | "Rejected";
  rejectionReason?: string | null;
  isVerified: boolean;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
  department?: DoctorDepartmentSummary | null;
  clinics?: DoctorClinicSummary[];
  user?: {
    name: string;
    email: string;
    image: string | null;
    phone: string | null;
  };
}

export interface Slot {
  id: string;
  doctorId: string;
  clinicId: string;
  date: string;
  startTime: string;
  endTime: string;
  startAt: string;
  endAt: string;
  consultationFee: number;
  consultationMode: "Online" | "In-Person";
  status: "Available" | "Reserved" | "Booked";
  appointmentId: string | null;
  reservationExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  clinic: DoctorClinicSummary | null;
}

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "In-Progress"
  | "Completed"
  | "Cancelled";
export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded";

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  slotId: string;
  clinicId: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  consultationFee: number;
  consultationMode: "Online" | "In-Person";
  meetingUrl?: string | null;
  symptoms: string;
  medicalHistory: string | null;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  transactionId: string | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
  doctor: {
    id: string;
    fullName: string;
    licenseNumber?: string | null;
    specialization: string;
    image: string | null;
    location: string | null;
  } | null;
  patient: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  } | null;
  clinic: {
    id: string;
    name: string;
    address: string;
    location: string | null;
  } | null;
  prescriptionId: string | null;
}

export interface Transaction {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentId: string;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  amount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  paymentMethod: string | null;
  receiptUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PrescriptionMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string | null;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  diagnosis: string;
  medications: PrescriptionMedication[];
  instructions: string | null;
  consultationNotes: string | null;
  createdAt: string;
  updatedAt: string;
  doctor: {
    id: string;
    fullName: string;
    specialization: string;
    image: string | null;
  } | null;
  patient: {
    id: string;
    name: string;
    email: string;
  } | null;
  appointment: {
    id: string;
    appointmentDate: string;
    startTime: string;
    endTime: string;
    status: AppointmentStatus;
  } | null;
}

export interface Review {
  id: string;
  doctorId: string;
  patientId: string;
  appointmentId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  patient: { id: string; name: string; image: string | null } | null;
  doctor: { id: string; fullName: string; specialization: string } | null;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export type DoctorListResult = { doctors: Doctor[]; pagination: Pagination };
export type SlotListResult = { slots: Slot[]; pagination: Pagination };
export type AppointmentListResult = {
  appointments: Appointment[];
  pagination: Pagination;
};
export type TransactionListResult = {
  transactions: Transaction[];
  pagination: Pagination;
};
export type PrescriptionListResult = {
  prescriptions: Prescription[];
  pagination: Pagination;
};
export type ReviewListResult = { reviews: Review[]; pagination: Pagination };
export type UserListResult = { users: User[]; pagination: Pagination };
export type AdminDoctorListResult = {
  doctors: Doctor[];
  pagination: Pagination;
};

export interface AiResult {
  summary: string;
  possibleConditions: string[];
  urgency: "Emergency" | "Urgent" | "Routine" | "Self-care";
  recommendedSpecialties: string[];
  selfCareTips: string[];
  redFlags: string[];
  recommendedDepartments: { id: string; name: string; slug: string }[];
  disclaimer: string;
}

export interface StatusCount {
  status: AppointmentStatus;
  count: number;
}

export interface RevenueMonthPoint {
  month: string;
  revenue: number;
  paidTransactions: number;
  appointments: number;
}

export interface AdminAnalytics {
  totals: {
    totalUsers: number;
    patients: number;
    verifiedDoctors: number;
    pendingDoctors: number;
    totalAppointments: number;
    completedAppointments: number;
    cancelledAppointments: number;
    totalRevenue: number;
    totalRefunded: number;
  };
  appointmentsByStatus: StatusCount[];
  revenueByMonth: RevenueMonthPoint[];
  topDoctors: {
    doctorId: string;
    fullName: string;
    specialization: string;
    rating: number;
    totalReviews: number;
    completedAppointments: number;
    revenue: number;
  }[];
  popularDepartments: {
    departmentId: string;
    name: string;
    appointmentCount: number;
  }[];
  recentAppointments: {
    id: string;
    appointmentDate: string;
    startTime: string;
    endTime: string;
    status: AppointmentStatus;
    paymentStatus: PaymentStatus;
    consultationFee: number;
    doctorName: string | null;
    patientName: string | null;
  }[];
}

export interface OperatorAnalytics {
  doctor: {
    id: string;
    fullName: string;
    specialization: string;
    rating: number;
    totalReviews: number;
    consultationFee: number;
    verificationStatus: "Pending" | "Approved" | "Rejected";
    isActive: boolean;
  } | null;
  totals: {
    totalAppointments: number;
    completedAppointments: number;
    upcomingAppointments: number;
    cancelledAppointments: number;
    totalPatients: number;
    totalEarnings: number;
  };
  averageRating: number;
  totalReviews: number;
  appointmentsByStatus: StatusCount[];
  earningsByMonth: RevenueMonthPoint[];
  upcomingAppointments: {
    id: string;
    appointmentDate: string;
    startTime: string;
    endTime: string;
    status: AppointmentStatus;
    paymentStatus: PaymentStatus;
    consultationMode: "Online" | "In-Person";
    consultationFee: number;
    patientName: string | null;
  }[];
  recentReviews: {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    patientName: string | null;
    patientImage: string | null;
  }[];
}

export interface AppointmentSessionStatus {
  session: { id: string; status: string | null; paymentStatus: string | null };
  appointment: Appointment | null;
  transaction: Transaction | null;
}
