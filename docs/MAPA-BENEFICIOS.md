# Mapa de Beneficios · App-Movil-CLUB-BE

## Estado actual previo a Fase B5

- **Ruta y permisos:** Módulo `beneficios` en `src/config/modulesConfig.ts`, habilitado para `distribuidor`, `mayorista` y `detallista`.
- **Pantalla actual:** `BusinessBenefitsView` en `src/components/BusinessView.tsx`, que mostraba catálogo de ítems por categoría (`BENEFIT_ITEMS`), modal de solicitud y listado "Mis solicitudes" (`business.benefitRequests`).
- **Niveles y reglas:** `BUSINESS_LEVELS` y `calculateBusinessLevel` en `src/data/seedData.ts` (Bronce, Plata, Oro, Diamante).
- **Recorrido demo:** Paso `dis-5` en `src/components/DemoTour.tsx` apuntando a `route: 'beneficios'` (`data-tour="biz-beneficios"`).

## Arquitectura objetivo (Fases B5–B7)

- **Contrato y tipos:** `src/types/benefitsContract.ts` (idéntico al contrato de la Sección 4).
- **Semilla y cálculos:** `src/data/benefitsSeed.ts` y `src/utils/benefitsCalculations.ts`.
- **Componentes UI modulares (`<= 150` líneas cada uno):**
  - `src/components/benefits/BenefitsPlanCard.tsx` (U1)
  - `src/components/benefits/BenefitsGoalsVisualizer.tsx` (U2)
  - `src/components/benefits/BenefitsExecutionList.tsx` (U3)
  - `src/components/benefits/BenefitsPortalView.tsx` (U4–U7 + conservación de "Mis solicitudes")
