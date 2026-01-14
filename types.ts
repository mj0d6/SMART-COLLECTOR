
// Defined a shared constant for target record count
export const TARGET_COUNT = 22465;

export enum CollectionStatus {
  PROMISED = 'وعد سداد',
  NO_ANSWER = 'بدون اجابه',
  WRONG_DATA = 'بيانات خاطئة',
  CALLBACK = 'Cool back',
  DECEASED = 'متوفي',
  HOPELESS = 'ميؤوس',
  SETTLED = 'تم السداد'
}

export type FixationOption = 'KEEP' | 'Rotation 1' | 'Rotation 2' | 'Rotation 3' | 'NEW';

export interface Customer {
  id: string;
  accountNumber: string; // 1
  amount: number; // 2
  fixation: FixationOption; // 3
  status: CollectionStatus; // 4
  name: string; // 5
  idNumber: string; // 6
  mobile: string; // 7
  collectorName: string; // 9
  supervisorName: string; // 10
  product: 'PF' | 'AL' | 'CC'; // 11
  debtAge: string; // 12
  businessEvaluation: 'Yes' | 'No'; // 13
  freezeDate: string; // 14
  ageOver60: 'Yes' | 'No'; // 15
  salaryClient: 'Yes' | 'No'; // 16
  isDeceased: 'Yes' | 'No'; // 17
  unarchivedBond: 'Yes' | 'No'; // 18
  caseNumber: string; // 19
  executiveReferenceNumber: string; // 20
  courtName: string; // 21
  sabilOrderNumber: string; // 22
  orderNotes: string; // 23
  discountRate: number; // 24
  settlementAmount: number; // 25
  paymentAmount: number; // 26
}
