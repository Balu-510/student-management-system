export interface Student {
  id: number;
  rollNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  department: string;
  yearOfStudy: number;
  cgpa: number;
  dateOfBirth: string; // ISO date (yyyy-MM-dd)
  createdAt: string;
}

/** Payload sent to the API when creating or updating a student. */
export type StudentRequest = Omit<Student, 'id' | 'createdAt'>;

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface StudentStats {
  totalStudents: number;
  averageCgpa: number;
  byDepartment: Record<string, number>;
}

export type SortDirection = 'asc' | 'desc';

export interface StudentQuery {
  q: string;
  department: string;
  page: number;
  size: number;
  sortBy: string;
  direction: SortDirection;
}

/** Error body returned by the Spring Boot API. */
export interface ApiError {
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}
