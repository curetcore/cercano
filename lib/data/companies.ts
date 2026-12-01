import "server-only";
import { db } from "@/lib/db";

/** Lista ligera para los selectores de los formularios. */
export async function companyOptions(workspaceId: string) {
  return db.company.findMany({
    where: { workspaceId },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
}
