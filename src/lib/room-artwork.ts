// Public files ship with Vite; BASE_URL keeps them local on either host.
export function roomArtworkPaths(baseUrl: string) {
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return {
    phone: `${base}images/dame-room-phone.webp`,
    tablet: `${base}images/dame-room-tablet.webp`,
    desktop: `${base}images/dame-room-desktop.webp`,
  };
}