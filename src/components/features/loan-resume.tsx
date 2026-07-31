import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { Payment } from "@/lib/loan-calculator";

const currencyFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

type LoanResumeProps = {
  loanAmount: number;
  loanStartDate: Date;
  loanTerm: number;
  interestRate: number;
  monthlySchedule: Payment[];
  biweeklySchedule: Payment[];
};

export function LoanResume({
  loanAmount,
  loanStartDate,
  loanTerm,
  interestRate,
  monthlySchedule,
  biweeklySchedule,
}: LoanResumeProps) {
  const dueDate = monthlySchedule[monthlySchedule.length - 1]?.dueDate;
  const totalToPay = biweeklySchedule.reduce(
    (prev, curr) => prev + curr.totalPayment,
    0,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumen del crédito</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-1">
          <Label>Monto del crédito</Label>
          <Label>{currencyFormatter.format(loanAmount)}</Label>

          <Label>Fecha de inicio de crédito</Label>
          <Label>{format(loanStartDate, "P", { locale: es })}</Label>

          <Label>Plazo en meses</Label>
          <Label>{loanTerm} MESES</Label>

          <Label>Fecha de vencimiento del crédito</Label>
          <Label>{dueDate ? format(dueDate, "P", { locale: es }) : "-"}</Label>

          <Label>Número de pagos</Label>
          <Label>{(loanTerm * 2).toString()}</Label>

          <Label>Tasa de interés anual sin IVA</Label>
          <Label>{interestRate} %</Label>

          <Label>Frecuencia de pago</Label>
          <Label>QUINCENAL</Label>

          <Label>Monto total a pagar</Label>
          <Label>{currencyFormatter.format(totalToPay)}</Label>
        </div>
      </CardContent>
    </Card>
  );
}
