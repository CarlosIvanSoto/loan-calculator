import { add, differenceInDays, setDate } from "date-fns";

export const LOAN_TERMS = [3, 6, 12, 24, 36, 48, 60] as const;

export type Payment = {
  number: number;
  days: number;
  dueDate: Date;
  principal: number;
  interest: number;
  fixedPaymentNoVAT: number;
  interestVAT: number;
  totalPayment: number;
  remainingBalance: number;
};

export type LoanCalculatorInput = {
  loanStartDate: Date;
  loanAmount: number;
  loanTerm: number;
  interestRate: number;
  includeIVA: boolean;
  iva: number;
};

export type LoanCalculatorResult = {
  monthlyPayment: string;
  biweeklyPayment: string;
  monthlySchedule: Payment[];
  biweeklySchedule: Payment[];
};

function nextBiweeklyDueDate(dueDate: Date) {
  return dueDate.getDate() > 15
    ? setDate(add(dueDate, { months: 1 }), 1)
    : setDate(dueDate, 16);
}

export function calculateLoan({
  loanStartDate,
  loanAmount,
  loanTerm,
  interestRate,
  includeIVA,
  iva,
}: LoanCalculatorInput): LoanCalculatorResult {
  const monthlyRate = interestRate / 1200; // Convert annual rate to monthly
  const monthlyFee =
    (loanAmount * monthlyRate) / (1 - (1 + monthlyRate) ** -loanTerm);
  const monthlyInterest = loanAmount * monthlyRate;

  const biweeklyRate = monthlyRate / 2;
  const biweeklyFee =
    (loanAmount * biweeklyRate) / (1 - (1 + biweeklyRate) ** -(loanTerm * 2));
  const biweeklyInterest = loanAmount * biweeklyRate;

  const ivaRate = iva / 100;
  const monthlyPayment = includeIVA
    ? monthlyFee + monthlyInterest * ivaRate
    : monthlyFee;
  const biweeklyPayment = includeIVA
    ? biweeklyFee + biweeklyInterest * ivaRate
    : biweeklyFee;

  const initialPayment: Payment = {
    number: 0,
    days: 0,
    dueDate: loanStartDate,
    principal: 0,
    interest: 0,
    fixedPaymentNoVAT: 0,
    interestVAT: 0,
    totalPayment: 0,
    remainingBalance: loanAmount,
  };

  const biweeklySchedule: Payment[] = [];
  Array(loanTerm * 2)
    .keys()
    .reduce<Payment>((prev, x) => {
      const dueDatePayment = nextBiweeklyDueDate(prev.dueDate);
      const daysPayment = differenceInDays(dueDatePayment, prev.dueDate);
      const interestPayment = prev.remainingBalance * biweeklyRate;
      const principalPayment = biweeklyFee - interestPayment;
      const ivaAmount = includeIVA ? interestPayment * ivaRate : 0;
      const newSchedule: Payment = {
        number: x + 1, // numero
        days: daysPayment, // días
        dueDate: dueDatePayment, // fecha de vencimiento
        principal: principalPayment, // Amortización de capital
        interest: interestPayment, // Intereses sin IVA
        fixedPaymentNoVAT: biweeklyFee, // Pago fijo sin IVA
        interestVAT: ivaAmount, // IVA de los intereses
        totalPayment: biweeklyFee + ivaAmount, // Pago total del periodo
        remainingBalance: prev.remainingBalance - principalPayment, // Saldo Insoluto
      };
      biweeklySchedule.push(newSchedule);
      return newSchedule;
    }, initialPayment);

  const monthlySchedule: Payment[] = [];
  Array(loanTerm)
    .keys()
    .reduce<Payment>((prev, x) => {
      const dueDatePayment = setDate(add(prev.dueDate, { months: 1 }), 1);
      const daysPayment = differenceInDays(dueDatePayment, prev.dueDate);
      const interestPayment = prev.remainingBalance * monthlyRate;
      const principalPayment = monthlyFee - interestPayment;
      const ivaAmount = includeIVA ? interestPayment * ivaRate : 0;
      const newSchedule: Payment = {
        number: x + 1,
        days: daysPayment,
        dueDate: dueDatePayment,
        principal: principalPayment,
        interest: interestPayment,
        fixedPaymentNoVAT: monthlyFee,
        interestVAT: ivaAmount,
        totalPayment: monthlyFee + ivaAmount,
        remainingBalance: prev.remainingBalance - principalPayment,
      };
      monthlySchedule.push(newSchedule);
      return newSchedule;
    }, initialPayment);

  return {
    monthlyPayment: monthlyPayment.toFixed(2),
    biweeklyPayment: biweeklyPayment.toFixed(2),
    monthlySchedule,
    biweeklySchedule,
  };
}
