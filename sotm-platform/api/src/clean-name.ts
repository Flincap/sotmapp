import { BadRequestException } from "@nestjs/common";

/** Trims and collapses inner spaces, so "  Easter   Convention " is stored
 *  as "Easter Convention". Rejects names that are only spaces. */
export function cleanName(name: string): string {
  const cleaned = name.trim().replace(/\s+/g, " ");
  if (!cleaned) throw new BadRequestException("Name can't be empty");
  return cleaned;
}
