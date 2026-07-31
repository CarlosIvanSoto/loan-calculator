import { addDays, differenceInCalendarDays } from "date-fns";
import { LOAN_TERMS } from "./loan-calculator";

// Todas las fechas de crédito se codifican como días transcurridos desde esta
// referencia para que quepan en 16 bits (~179 años de rango). Se usa hora
// local (no UTC) porque differenceInCalendarDays/addDays de date-fns operan
// sobre el calendario local: mezclar un instante UTC con esas funciones
// desplaza la fecha reconstruida un día en husos horarios negativos.
const REFERENCE_DATE = new Date(2020, 0, 1);

const BITS_AMOUNT = BigInt(27);
const BITS_TERM = BigInt(3);
const BITS_RATE = BigInt(9);
const BITS_IVA = BigInt(9);
const BITS_INCLUDE_IVA = BigInt(1);
const BITS_DATE = BigInt(16);

const RATE_SCALE = 10; // 1 decimal (paso 0.1)
const MAX_AMOUNT = 2 ** Number(BITS_AMOUNT) - 1;
const MAX_RATE_FIXED = 2 ** Number(BITS_RATE) - 1;
const MAX_DATE_DAYS = 2 ** Number(BITS_DATE) - 1;

export type LoanPreset = {
  loanStartDate: Date;
  loanAmount: number;
  loanTerm: number;
  interestRate: number;
  includeIVA: boolean;
  iva: number;
};

function maskFor(bits: bigint): bigint {
  return (BigInt(1) << bits) - BigInt(1);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function parseBase36(code: string): bigint {
  let value = BigInt(0);
  for (const char of code.toLowerCase()) {
    const digit = Number.parseInt(char, 36);
    if (Number.isNaN(digit))
      throw new Error(`Carácter inválido en el código: ${char}`);
    value = value * BigInt(36) + BigInt(digit);
  }
  return value;
}

export function encodeLoanPreset(preset: LoanPreset): string {
  const termIndex = LOAN_TERMS.indexOf(
    preset.loanTerm as (typeof LOAN_TERMS)[number],
  );
  if (termIndex === -1) throw new Error(`Plazo inválido: ${preset.loanTerm}`);

  const rateFixed = clamp(
    Math.round(preset.interestRate * RATE_SCALE),
    0,
    MAX_RATE_FIXED,
  );
  const ivaFixed = clamp(
    Math.round(preset.iva * RATE_SCALE),
    0,
    MAX_RATE_FIXED,
  );
  const daysSinceRef = clamp(
    differenceInCalendarDays(preset.loanStartDate, REFERENCE_DATE),
    0,
    MAX_DATE_DAYS,
  );
  const amountFixed = clamp(Math.round(preset.loanAmount), 0, MAX_AMOUNT);

  let value = BigInt(amountFixed);
  value = (value << BITS_TERM) | BigInt(termIndex);
  value = (value << BITS_RATE) | BigInt(rateFixed);
  value = (value << BITS_IVA) | BigInt(ivaFixed);
  value = (value << BITS_INCLUDE_IVA) | BigInt(preset.includeIVA ? 1 : 0);
  value = (value << BITS_DATE) | BigInt(daysSinceRef);

  return value.toString(36);
}

export function decodeLoanPreset(
  code: string | null | undefined,
): LoanPreset | null {
  if (!code) return null;

  let value: bigint;
  try {
    value = parseBase36(code);
  } catch {
    return null;
  }

  const daysSinceRef = Number(value & maskFor(BITS_DATE));
  value >>= BITS_DATE;
  const includeIVA = (value & maskFor(BITS_INCLUDE_IVA)) === BigInt(1);
  value >>= BITS_INCLUDE_IVA;
  const ivaFixed = Number(value & maskFor(BITS_IVA));
  value >>= BITS_IVA;
  const rateFixed = Number(value & maskFor(BITS_RATE));
  value >>= BITS_RATE;
  const termIndex = Number(value & maskFor(BITS_TERM));
  value >>= BITS_TERM;
  const amountFixed = Number(value & maskFor(BITS_AMOUNT));

  const loanTerm = LOAN_TERMS[termIndex];
  if (loanTerm === undefined) return null;

  return {
    loanTerm,
    loanAmount: amountFixed,
    interestRate: rateFixed / RATE_SCALE,
    iva: ivaFixed / RATE_SCALE,
    includeIVA,
    loanStartDate: addDays(REFERENCE_DATE, daysSinceRef),
  };
}
