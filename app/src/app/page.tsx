import Link from "next/link";
import { getDogs } from "@/lib/dogs";
import HeroSection from "@/components/home/HeroSection";
import RescueStepsCard from "@/components/shared/RescueStepsCard";
import StatsBar from "@/components/home/StatsBar";
import FeaturedDogs from "@/components/home/FeaturedDogs";
import SponsorSection from "@/components/home/SponsorSection";

export default async function Home() {
  const allDogs = await getDogs();
  const adoptionDogs = allDogs.filter((d) => d.estado === "adopcion");
  const adoptedCount = allDogs.filter((d) => d.estado === "adoptado").length;
  const totalRescued = allDogs.length;

  const stats = [
    { label: "perritos rescatados", value: totalRescued.toString(), color: "#16808A" },
    { label: "con familia nueva", value: adoptedCount.toString(), color: "#6FA84E" },
    { label: "vacunados y esterilizados", value: "100%", color: "#EF9BB4" },
    { label: "sin fines de lucro", value: "100%", color: "#B394D4" },
  ];

  return (
    <>
      <HeroSection />

      {/* Featured dogs */}
      <section className="max-w-content mx-auto px-5 py-12 md2:py-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display font-extrabold text-3xl text-text">
              Perritos buscando familia
            </h2>
            <p className="text-text-muted text-base mt-1">Ellos ya están listos. ¿Y tú?</p>
          </div>
          <Link href="/galeria" className="font-display font-extrabold text-teal hover:text-teal-dark text-sm">
            Ver todos →
          </Link>
        </div>

        {adoptionDogs.length > 0 ? (
          <FeaturedDogs dogs={adoptionDogs} />
        ) : (
          <div className="text-center py-8 text-text-muted">
            <p>No hay perritos disponibles para adopción en este momento.</p>
          </div>
        )}
      </section>

      {/* Apadrina */}
      <SponsorSection />

      {/* About teaser */}
      <section className="max-w-content mx-auto px-5 py-12 md2:py-16">
        <div className="bg-surface border border-border rounded-card p-8 md2:p-14 grid grid-cols-1 md2:grid-cols-2 gap-8 md2:gap-14 items-center">
          {/* Text */}
          <div>
            <div className="inline-block bg-purple-soft text-purple-dark font-display font-extrabold text-sm px-4 py-2 rounded-pill mb-4">
              Quiénes somos
            </div>
            <h2 className="font-display font-extrabold text-3xl md2:text-5xl md2:leading-[1.08] text-text mb-4">
              Vecinos y vecinas con una misión de arcoíris
            </h2>
            <p className="text-text-secondary2 text-lg md2:text-xl leading-relaxed mb-4">
              Somos un grupo <b>sin fines de lucro</b> que ayuda a animalitos en situación de calle,
              maltrato, abandono, sin comida, sin hogar o con enfermedades.
            </p>
            <p className="text-text-secondary2 text-lg md2:text-xl leading-relaxed">
              Nuestro objetivo es prepararlos para encontrar{" "}
              <b style={{ color: "#EF9BB4" }}>una familia amorosa y responsable.</b>
            </p>
          </div>

          {/* Steps card */}
          <RescueStepsCard large />
        </div>
      </section>

      {/* Stats */}
      <StatsBar stats={stats} />
    </>
  );
}

export const revalidate = 1;
