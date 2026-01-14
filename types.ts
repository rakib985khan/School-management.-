// Defines the Student Model as requested
export interface Student {
  id: string; // Unique identifier (UUID)
  name: string;
  grade: string; // "Class" in the prompt, renamed to avoid keyword conflict
  roll: string;
  section: string;
  fatherName: string;
  motherName: string;
  phone: string;
  address: string;
}

export interface SubjectMark {
  subject: string;
  marks: number;
  grade: string;
  gpa: number;
}

export interface StudentResult {
  id: string;
  studentId: string;
  examType: string;
  subjects: SubjectMark[];
  totalMarks: number;
  cgpa: string;
  finalGrade: string;
  isPassed: boolean;
  generatedDate: string;
}

export type GradeLevel = '6' | '7' | '8' | '9' | '10';
export type Section = 'A' | 'B';

export const GRADE_OPTIONS: GradeLevel[] = ['6', '7', '8', '9', '10'];
export const SECTION_OPTIONS: Section[] = ['A', 'B'];

export const SUBJECT_LIST = [
  'Mathematics',
  'English',
  'Science',
  'Social Studies', 
  'Religious Studies',
  'ICT'
];

export const calculateGrade = (marks: number): { grade: string; gpa: number } => {
  if (marks >= 80) return { grade: 'A+', gpa: 5.00 };
  if (marks >= 70) return { grade: 'A', gpa: 4.00 };
  if (marks >= 60) return { grade: 'A-', gpa: 3.50 };
  if (marks >= 50) return { grade: 'B', gpa: 3.00 };
  if (marks >= 40) return { grade: 'C', gpa: 2.00 };
  if (marks >= 33) return { grade: 'D', gpa: 1.00 };
  return { grade: 'F', gpa: 0.00 };
};