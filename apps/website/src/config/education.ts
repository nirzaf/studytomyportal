import { examBoards } from '@/components/examboards/examBoardsData';

export const curriculumOptions = examBoards.map((board) => ({ value: board.id, label: board.name }));

export const subjectOptions = [
  'Mathematics', 'English', 'Physics', 'Chemistry', 'Biology', 'Science',
  'Economics', 'Business Studies', 'Accounting', 'Computer Science', 'Other'
];

export const gradeOptions = [
  'Year 3', 'Year 4', 'Year 5', 'Year 6', 'Year 7', 'Year 8', 'Year 9',
  'Year 10', 'Year 11', 'Year 12', 'Year 13', 'Adult learner'
];

export const countryOptions = [
  'Australia', 'Qatar', 'Sri Lanka', 'United Kingdom', 'United Arab Emirates',
  'Canada', 'New Zealand', 'United States', 'Other'
];

export const timezoneOptions = [
  'Australia/Melbourne', 'Australia/Sydney', 'Australia/Perth', 'Asia/Qatar',
  'Asia/Colombo', 'Europe/London', 'Asia/Dubai', 'America/New_York',
  'America/Los_Angeles', 'Pacific/Auckland', 'UTC'
];

export const weekdayOptions = [
  { value: 'Monday', label: 'Monday' }, { value: 'Tuesday', label: 'Tuesday' },
  { value: 'Wednesday', label: 'Wednesday' }, { value: 'Thursday', label: 'Thursday' },
  { value: 'Friday', label: 'Friday' }, { value: 'Saturday', label: 'Saturday' },
  { value: 'Sunday', label: 'Sunday' }
];

export const preferredTimeOptions = ['Morning', 'Afternoon', 'Evening', 'Flexible'];
