"use client";

import { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { calculateLoan } from "@/lib/loan-calculator";
import { LoanDetails } from "./loan-details";
import { LoanResume } from "./loan-resume";
import { LoanTable } from "./loan-table";

const DEFAULT_LOAN_AMOUNT = 10000;

const LoanCalculator = () => {
  const [loanStartDate, setLoanStartDate] = useState<Date | undefined>(
    () => new Date(),
  );
  const [loanAmount, setLoanAmount] = useState<number>(DEFAULT_LOAN_AMOUNT);
  const [loanTerm, setLoanTerm] = useState<number>(60);
  const [interestRate, setInterestRate] = useState<number>(10);
  const [includeIVA, setIncludeIVA] = useState<boolean>(true);
  const [iva, setIVA] = useState<number>(19);

  const {
    monthlyPayment,
    biweeklyPayment,
    monthlySchedule: monthlyAmortizationSchedule,
    biweeklySchedule: biweeklyAmortizationSchedule,
  } = useMemo(
    () =>
      calculateLoan({
        loanStartDate: loanStartDate || new Date(),
        loanAmount,
        loanTerm,
        interestRate,
        includeIVA,
        iva,
      }),
    [loanStartDate, loanAmount, loanTerm, interestRate, includeIVA, iva],
  );

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex gap-4">
        <LoanDetails
          loanStartDate={loanStartDate}
          onLoanStartDateChange={setLoanStartDate}
          loanAmount={loanAmount}
          onLoanAmountChange={setLoanAmount}
          loanTerm={loanTerm}
          onLoanTermChange={setLoanTerm}
          interestRate={interestRate}
          onInterestRateChange={setInterestRate}
          includeIVA={includeIVA}
          onIncludeIVAChange={setIncludeIVA}
          iva={iva}
          onIvaChange={setIVA}
          monthlyPayment={monthlyPayment}
          biweeklyPayment={biweeklyPayment}
        />
        <section className="flex flex-col gap-4">
          {monthlyPayment && biweeklyPayment && (
            <LoanResume
              loanAmount={loanAmount}
              loanStartDate={loanStartDate || new Date()}
              loanTerm={loanTerm}
              interestRate={interestRate}
              monthlySchedule={monthlyAmortizationSchedule}
              biweeklySchedule={biweeklyAmortizationSchedule}
            />
          )}
          <Tabs defaultValue="biweekly" className="w-full">
            <TabsList>
              <TabsTrigger value="biweekly">Quincenal</TabsTrigger>
              <TabsTrigger value="monthly">Mensual</TabsTrigger>
            </TabsList>
            <TabsContent value="biweekly">
              <LoanTable data={biweeklyAmortizationSchedule} />
            </TabsContent>
            <TabsContent value="monthly">
              <LoanTable data={monthlyAmortizationSchedule} />
            </TabsContent>
          </Tabs>
        </section>
      </div>
    </div>
  );
};

export default LoanCalculator;
