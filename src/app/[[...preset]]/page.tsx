import { notFound } from "next/navigation";
import LoanCalculator from "@/components/features/loan-calculator";
import { decodeLoanPreset } from "@/lib/loan-preset";

type HomeProps = {
  params: Promise<{ preset?: string[] }>;
};

export default async function Home({ params }: HomeProps) {
  const { preset } = await params;
  if (preset && preset.length > 1) notFound();
  const code = preset?.[0];

  const initialPreset = decodeLoanPreset(code);

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-6 px-4 py-10">
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Calculadora de amortización de préstamos
        </h1>
        <p className="text-sm font-bold text-muted-foreground">
          Calcula tus pagos mensuales y quincenales, con o sin IVA.
        </p>
      </div>
      <LoanCalculator initialPreset={initialPreset} />
    </main>
  );
}
