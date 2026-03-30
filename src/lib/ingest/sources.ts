import type { SourceItem, SourceKind, SourceTier } from "@/lib/db/schema";

interface FeedConfig {
  name: string;
  url: string;
  kind: SourceKind;
  tier: SourceTier;
}

const OFFICIAL_FEEDS: FeedConfig[] = [
  { name: "Defense News", url: "https://www.defensenews.com/arc/outboundfeeds/rss/category/pentagon/", kind: "official", tier: "A" },
  { name: "US CENTCOM", url: "https://www.centcom.mil/MEDIA/NEWS-ARTICLES/RSS/", kind: "official", tier: "A" },
  { name: "EIA Press", url: "https://www.eia.gov/tools/rss/eia.xml", kind: "official", tier: "A" }
];

const SOCIAL_FEEDS: FeedConfig[] = [
  { name: "BBC Persian", url: "https://feeds.bbci.co.uk/persian/rss.xml", kind: "social", tier: "C" },
  { name: "Iran International", url: "https://www.iranintl.com/en/rss.xml", kind: "social", tier: "C" }
];

async function fetchRss(feed: FeedConfig): Promise<SourceItem[]> {
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`;
  const res = await fetch(endpoint, { next: { revalidate: 60 * 60 } });
  if (!res.ok) return [];
  const json = (await res.json()) as {
    items?: Array<{ title?: string; link?: string; pubDate?: string; description?: string }>;
  };
  const items = json.items ?? [];
  return items.slice(0, 4).map((item, index) => ({
    id: `${feed.name.toLowerCase().replace(/\s+/g, "-")}-${index}-${Date.now()}`,
    title: item.title ?? `${feed.name} update`,
    url: item.link ?? feed.url,
    publisher: feed.name,
    kind: feed.kind,
    tier: feed.tier,
    publishedAt: new Date(item.pubDate ?? Date.now()).toISOString(),
    snippet: (item.description ?? "").replace(/<[^>]+>/g, "").slice(0, 220)
  }));
}

async function fetchWikipediaSignals(): Promise<SourceItem[]> {
  const url =
    "https://en.wikipedia.org/api/rest_v1/page/summary/Iran%E2%80%93Israel_war";
  const res = await fetch(url, { next: { revalidate: 60 * 60 } });
  if (!res.ok) return [];
  const data = (await res.json()) as { title?: string; extract?: string; content_urls?: { desktop?: { page?: string } } };
  return [
    {
      id: `wikipedia-${Date.now()}`,
      title: data.title ?? "Wikipedia conflict summary",
      url: data.content_urls?.desktop?.page ?? "https://en.wikipedia.org/wiki/Iran%E2%80%93Israel_war",
      publisher: "Wikipedia",
      kind: "wikipedia",
      tier: "B",
      publishedAt: new Date().toISOString(),
      snippet: data.extract?.slice(0, 220) ?? "Live summary signal from Wikipedia."
    }
  ];
}

export async function ingestSources(): Promise<SourceItem[]> {
  const official = (await Promise.all(OFFICIAL_FEEDS.map(fetchRss))).flat();
  const social = (await Promise.all(SOCIAL_FEEDS.map(fetchRss))).flat();
  const wikipedia = await fetchWikipediaSignals();
  const combined = [...official, ...wikipedia, ...social];

  if (combined.length > 0) return combined;

  return [
    {
      id: `fallback-a-${Date.now()}`,
      title: "Fallback: official source retrieval failed",
      url: "https://www.defense.gov/News/",
      publisher: "DoD",
      kind: "official",
      tier: "A",
      publishedAt: new Date().toISOString(),
      snippet: "Automatic fallback item used when live feeds fail. Refresh will retry on next schedule."
    }
  ];
}

export function buildObservedSignalsFromSources(sources: SourceItem[]) {
  const text = sources.map((s) => `${s.title} ${s.snippet}`.toLowerCase()).join(" ");
  const equipmentSignals = {
    interceptorMissile: Math.min(120, 12 + (text.match(/missile|intercept/g)?.length ?? 0) * 2),
    precisionMunition: Math.min(240, 20 + (text.match(/strike|munition|sortie/g)?.length ?? 0) * 3),
    surveillanceDrone: Math.min(40, 5 + (text.match(/drone|uav|recon/g)?.length ?? 0)),
    navalInterceptor: Math.min(80, 8 + (text.match(/naval|destroyer|ship/g)?.length ?? 0))
  };

  const operationMultipliers = {
    navalPosture: 1 + Math.min(0.9, (text.match(/carrier|destroyer|naval/g)?.length ?? 0) * 0.08),
    aerialSorties: 1 + Math.min(0.9, (text.match(/sortie|airstrike|fighter/g)?.length ?? 0) * 0.06),
    intelAndSupport: 1 + Math.min(0.9, (text.match(/intel|support|surveillance/g)?.length ?? 0) * 0.05)
  };

  return { equipmentSignals, operationMultipliers };
}
