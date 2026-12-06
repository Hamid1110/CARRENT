import type { Metadata } from "next";
import SavedCars from "@/components/SavedCars";
import { requirePageUser } from "@/lib/session";

export const metadata: Metadata = { title: "Saved cars" };

/** The saved list comes from the many-to-many User ↔ Car relation, loaded in the root layout. */
export default async function SavedPage() {
  await requirePageUser("/dashboard/saved");
  return <SavedCars />;
}
