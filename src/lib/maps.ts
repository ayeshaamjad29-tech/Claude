import type { WeddingEvent } from "@/content/schema";

type Venue = WeddingEvent["venue"];

/**
 * A Google Maps link for a venue. Uses the universal Maps URL, which needs no
 * API key and opens the Maps app on phones.
 * https://developers.google.com/maps/documentation/urls/get-started
 */
export function mapLink(venue: Venue): string {
  if (venue.mapUrl) return venue.mapUrl;
  const query = venue.coordinates
    ? `${venue.coordinates.lat},${venue.coordinates.lng}`
    : `${venue.name}, ${venue.address}, ${venue.city}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
