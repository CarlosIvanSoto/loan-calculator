# Loan Calculator

Calculadora de amortización de préstamos construida con Next.js. Calcula el pago mensual y quincenal de un crédito (con o sin IVA sobre intereses), muestra la tabla de amortización completa y permite compartir una simulación por URL.

## Características

- Cálculo de pagos mensuales y quincenales a partir de monto, plazo, tasa de interés anual e IVA.
- Tabla de amortización detallada por periodo (capital, intereses, IVA, saldo insoluto).
- Resumen del crédito: fecha de vencimiento, número de pagos y monto total a pagar.
- Simulaciones compartibles: los parámetros se codifican en la URL (`/[código]`) para reproducir el mismo cálculo al abrir el enlace.

## Stack

- [Next.js](https://nextjs.org) (App Router, Turbopack)
- React 19 + TypeScript
- Tailwind CSS v4
- [shadcn/ui](https://ui.shadcn.com) sobre [Base UI](https://base-ui.com)
- [Biome](https://biomejs.dev) para lint y formato
- [pnpm](https://pnpm.io) como gestor de paquetes

## Empezando

Instala las dependencias y levanta el servidor de desarrollo:

```bash
pnpm install
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000) para ver la aplicación.

## Scripts

- `pnpm dev` — servidor de desarrollo.
- `pnpm build` — build de producción.
- `pnpm start` — sirve el build de producción.
- `pnpm lint` — corre Biome en modo chequeo.
- `pnpm format` — formatea el código con Biome.

## Estructura del proyecto

- `src/app/[[...preset]]/page.tsx` — página principal; decodifica un preset opcional desde la URL.
- `src/components/features/` — componentes de la calculadora (`loan-calculator`, `loan-details`, `loan-resume`, `loan-table`).
- `src/components/ui/` — primitivas de UI generadas con shadcn/ui.
- `src/lib/loan-calculator.ts` — motor de cálculo de amortización.
- `src/lib/loan-preset.ts` — codificación/decodificación de parámetros del crédito en la URL.
