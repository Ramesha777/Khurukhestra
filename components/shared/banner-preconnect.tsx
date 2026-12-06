import { linkOrigin } from "@/lib/format";

export function BannerPreconnect({ urls }: { urls: (string | undefined)[] }) {
  const origins = [...new Set(urls.flatMap((url) => {
    const origin = linkOrigin(url);
    return origin ? [origin] : [];
  }))];
  return origins.map((origin) => <link key={origin} rel="preconnect" href={origin} />);
}
