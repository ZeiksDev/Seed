import "server-only";
import { db } from "../db";
import { parseJson } from "../types";
import type { MascotProps } from "@/components/mascot";

/** Mascote da pessoa, pronta para <Mascot {...props} />. Cria uma por omissão se faltar. */
export async function getSeedProfile(userId: string) {
  const seed =
    (await db.seed.findUnique({ where: { userId } })) ??
    (await db.seed.create({ data: { userId } }));
  const accessories = parseJson<string[]>(seed.accessories, []);
  const mascot: MascotProps = {
    character: seed.character,
    color: seed.color,
    customColor: seed.customColor,
    accessories,
  };
  return { seed, accessories, mascot };
}
