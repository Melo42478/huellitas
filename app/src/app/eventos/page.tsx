import { getEvents } from "@/lib/events";
import EventosClient from "@/components/events/EventosClient";

export default async function EventosPage() {
  const events = await getEvents();

  return (
    <section className="max-w-content mx-auto px-5 py-11 md2:py-14">
      <h1 className="font-display font-extrabold text-4xl mb-1">Nuestros eventos</h1>
      <p className="text-text-muted text-lg mb-6 md2:mb-8">
        Jornadas de adopción, colectas y convivencias. Aquí quedan las fotos de cada día.
      </p>

      <EventosClient events={events} />
    </section>
  );
}

export const revalidate = 60;
