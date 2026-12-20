function extractCoordsOrPlaceEmbed(url: string): string | null {
  // 1. /search/10.719409,+106.571666 or /search/10.719409,106.571666
  const searchCoord = url.match(/\/search\/(-?\d+\.\d+),\s*\+?(-?\d+\.\d+)/);
  if (searchCoord) {
    return `https://maps.google.com/maps?q=${searchCoord[1]},${searchCoord[2]}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  }

  // 2. !3d10.719409!4d106.571666 (exact pin coordinates in Google Maps URLs)
  const pinCoord = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (pinCoord) {
    return `https://maps.google.com/maps?q=${pinCoord[1]},${pinCoord[2]}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  }

  // 3. @10.719409,106.571666
  const atCoord = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atCoord) {
    return `https://maps.google.com/maps?q=${atCoord[1]},${atCoord[2]}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  }

  // 4. ?q=10.719409,106.571666
  const qCoord = url.match(/[?&]q=(-?\d+\.\d+),\s*\+?(-?\d+\.\d+)/);
  if (qCoord) {
    return `https://maps.google.com/maps?q=${qCoord[1]},${qCoord[2]}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  }

  // 5. /maps/place/Place+Name/...
  const placeMatch = url.match(/\/maps\/place\/([^/@?#]+)/);
  if (placeMatch?.[1]) {
    return `https://maps.google.com/maps?q=${placeMatch[1]}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  }

  return null;
}

export async function resolveGoogleMapsEmbedUrl(
  customUrl?: string,
  fallbackAddress?: string
): Promise<string> {
  const trimmed = customUrl?.trim() || "";
  const fallbackQuery = encodeURIComponent(
    fallbackAddress?.trim() || "TP. Hồ Chí Minh"
  );
  const fallbackEmbed = `https://maps.google.com/maps?q=${fallbackQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  if (!trimmed) return fallbackEmbed;

  if (trimmed.includes("/maps/embed") || trimmed.includes("output=embed")) {
    return trimmed;
  }

  const directMatch = extractCoordsOrPlaceEmbed(trimmed);
  if (directMatch) return directMatch;

  // Resolve short links like https://maps.app.goo.gl/... or https://goo.gl/maps/...
  if (
    trimmed.includes("maps.app.goo.gl") ||
    trimmed.includes("goo.gl/maps")
  ) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(trimmed, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        next: { revalidate: 86400 },
      });
      clearTimeout(timer);

      const location = res.headers.get("location");
      if (location) {
        const resolvedMatch = extractCoordsOrPlaceEmbed(location);
        if (resolvedMatch) return resolvedMatch;
      }
    } catch {
      // Fallback gracefully to address if short-link resolution times out
    }
  }

  return fallbackEmbed;
}
