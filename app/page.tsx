import CalendarApp from "@/components/CalendarApp";
import { getProfessors } from "@/lib/fetchProfessors";

export const revalidate = 1800;

export default async function Page() {
  const professors = await getProfessors();
  return <CalendarApp professors={professors} />;
}
