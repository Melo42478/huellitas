import { RESCUE_STEPS } from "@/lib/content";

export default function RescueStepsCard({ large = false }: { large?: boolean }) {
  return (
    <div className={`bg-green-soft border border-border rounded-row ${large ? "p-7 md2:p-9" : "p-6"}`}>
      <h3 className={`font-display font-extrabold text-green mb-4 ${large ? "text-2xl mb-5" : "text-lg"}`}>
        ¿Qué hacemos con cada rescate?
      </h3>
      <div className={`flex flex-col ${large ? "gap-4" : "gap-3"}`}>
        {RESCUE_STEPS.map((step) => (
          <div key={step.label} className={`flex items-center ${large ? "gap-4" : "gap-3.5"}`}>
            <div
              className={`flex-shrink-0 rounded-pill flex items-center justify-center font-display font-bold ${
                large ? "w-14 h-14 text-2xl" : "w-11 h-11 text-lg"
              }`}
              style={{ backgroundColor: step.color }}
            >
              {step.icon}
            </div>
            <div className={`font-display font-extrabold text-text-secondary2 ${large ? "text-lg" : "text-sm"}`}>
              {step.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
