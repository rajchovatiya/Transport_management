import { formatDateRange, formatINR, formatVehicleNumber } from "@tx/utils";
import { Badge } from "@/components/ui/badge";
import { findVehicle } from "@/lib/data";
import type { FleetVehicle, PostStatus, TruckPostRecord } from "@/lib/carrier-data";

export const POST_STATUS: Record<
  PostStatus,
  { label: string; tone: "success" | "brand" | "neutral" }
> = {
  live: { label: "Live", tone: "success" },
  booked: { label: "Got a load", tone: "brand" },
  expired: { label: "Ended", tone: "neutral" },
  hidden: { label: "Hidden", tone: "neutral" },
};

export function PostStatusBadge({ status }: { status: PostStatus }) {
  const s = POST_STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function postStops(post: TruckPostRecord): string[] {
  return [post.from, ...post.via, post.to];
}

export function vehicleLine(vehicle: FleetVehicle | undefined): string {
  if (!vehicle) return "Truck";
  return `${formatVehicleNumber(vehicle.number)} · ${findVehicle(vehicle.typeCode)?.short ?? "Truck"} · ${vehicle.body}`;
}

export function postPriceText(post: TruckPostRecord): string {
  return post.price ? formatINR(post.price) : "Ask for price";
}

export function postShareText(post: TruckPostRecord, vehicle: FleetVehicle | undefined): string {
  return `Empty truck available: ${postStops(post).join(" → ")}, ${formatDateRange(post.availableFrom, post.availableTo)}. ${vehicleLine(vehicle)}. ${post.price ? `Expected ${formatINR(post.price)}. ` : ""}Contact on Transport Exchange.`;
}

export function whatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
