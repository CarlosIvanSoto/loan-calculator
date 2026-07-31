import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { LOAN_TERMS } from "@/lib/loan-calculator";

const terms: readonly number[] = LOAN_TERMS;

type LoanDetailsProps = {
  loanStartDate: Date | undefined;
  onLoanStartDateChange: (date: Date | undefined) => void;
  loanAmount: number;
  onLoanAmountChange: (value: number) => void;
  loanTerm: number;
  onLoanTermChange: (value: number) => void;
  interestRate: number;
  onInterestRateChange: (value: number) => void;
  includeIVA: boolean;
  onIncludeIVAChange: (value: boolean) => void;
  iva: number;
  onIvaChange: (value: number) => void;
  monthlyPayment: string;
  biweeklyPayment: string;
};

export function LoanDetails({
  loanStartDate,
  onLoanStartDateChange,
  loanAmount,
  onLoanAmountChange,
  loanTerm,
  onLoanTermChange,
  interestRate,
  onInterestRateChange,
  includeIVA,
  onIncludeIVAChange,
  iva,
  onIvaChange,
  monthlyPayment,
  biweeklyPayment,
}: LoanDetailsProps) {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Detalles del crédito</CardTitle>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="loanStartDate">Fecha de inicio</FieldLabel>
            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    id="loanStartDate"
                    variant={"outline"}
                    data-empty={!loanStartDate}
                    className="w-53 justify-between text-left font-normal data-[empty=true]:text-muted-foreground"
                  >
                    {loanStartDate ? (
                      format(loanStartDate, "PPP", { locale: es })
                    ) : (
                      <span>Elige una fecha</span>
                    )}
                    <ChevronDownIcon data-icon="inline-end" />
                  </Button>
                }
              />
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={loanStartDate}
                  onSelect={onLoanStartDateChange}
                  defaultMonth={loanStartDate}
                  locale={es}
                />
              </PopoverContent>
            </Popover>
          </Field>

          <Field>
            <FieldLabel htmlFor="loanAmount">Importe a solicitar</FieldLabel>
            <Input
              id="loanAmount"
              type="number"
              min="2000"
              step="1000"
              value={loanAmount}
              onChange={(e) => onLoanAmountChange(Number(e.target.value))}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="loanTerm">Plazo (meses)</FieldLabel>
            <Slider
              id="loanTerm"
              min={0}
              max={6}
              step={1}
              value={[terms.indexOf(loanTerm)]}
              onValueChange={(value) =>
                onLoanTermChange(terms[value as number])
              }
            />
            <div className="flex justify-between">
              {terms.map((month) => (
                <Label className="flex-1 justify-center" key={month}>
                  {month}
                </Label>
              ))}
            </div>
          </Field>

          <Field>
            <FieldLabel htmlFor="interestRate">
              Tasa de interés fija (anual %)
            </FieldLabel>
            <Input
              id="interestRate"
              type="number"
              min="0"
              max="50"
              step="0.1"
              value={interestRate}
              onChange={(e) => onInterestRateChange(Number(e.target.value))}
            />
          </Field>

          <FieldSet>
            <FieldLegend variant="label">IVA de préstamo</FieldLegend>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="iva" className="sr-only">
                  IVA de préstamo
                </FieldLabel>
                <Input
                  id="iva"
                  type="number"
                  min="0"
                  max="50"
                  step="0.1"
                  value={iva}
                  onChange={(e) => onIvaChange(Number(e.target.value))}
                />
              </Field>

              <Field orientation="horizontal">
                <FieldLabel htmlFor="includeIVA">Incluir IVA</FieldLabel>
                <Switch
                  id="includeIVA"
                  checked={includeIVA}
                  onCheckedChange={onIncludeIVAChange}
                />
              </Field>
            </FieldGroup>
          </FieldSet>

          {monthlyPayment && biweeklyPayment && (
            <Field className="text-center">
              <FieldDescription>
                Tu pago mensual seria:
                <span className="block font-bold text-foreground">
                  ${monthlyPayment}
                </span>
              </FieldDescription>

              <FieldDescription>
                Tu pago quincenal seria:
                <span className="block font-bold text-foreground">
                  ${biweeklyPayment}
                </span>
              </FieldDescription>

              {includeIVA && (
                <FieldDescription>IVA de interés incluido.</FieldDescription>
              )}
            </Field>
          )}
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
