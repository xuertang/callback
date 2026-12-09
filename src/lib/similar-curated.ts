import type { Problem } from "./types";

// Hand-picked neighbours for the problems the scorer in similar-problems.ts
// cannot place well: the system-design prompts, which share a theme (feeds,
// storage, pipelines, tokens) far more than they share words. Each entry
// lists a problem's closest few, best first; the relation is read both
// ways, so a pair needs writing once. Curated neighbours come before the
// computed ones on the page. The seed refuses a slug that no longer exists,
// a cross-category pair, or a problem listing itself.

// prettier-ignore
export const curatedSimilar: Record<string, string[]> = {
  "design-rate-limiter": ["design-global-quota-system", "design-ad-click-aggregator", "design-acl-check-service"],
  "design-url-shortener": ["design-distributed-kv-store", "design-digit-square-service", "design-web-crawler"],
  "design-news-feed": ["design-pinterest-home-feed", "design-notification-system", "design-photo-sharing-frontend", "design-local-business-reviews"],
  "design-pinterest-home-feed": ["design-news-feed", "design-visual-search", "design-notification-system"],
  "design-notification-system": ["design-news-feed", "design-pinterest-home-feed", "design-ads-event-reporting"],
  "design-search-typeahead": ["design-autocomplete-frontend", "design-visual-search", "design-marketplace-catalog", "design-local-business-reviews"],
  "design-ads-event-reporting": ["design-ad-click-aggregator", "design-distributed-metrics-system", "design-centralized-logging"],
  "design-catalog-update-pipeline": ["design-marketplace-catalog", "design-ticket-to-pull-request-pipeline", "design-cloud-queue-service", "design-distributed-job-scheduler"],
  "design-image-upload-serving": ["design-blob-storage", "design-cloud-photo-sync", "design-video-sharing-platform", "design-photo-sharing-frontend"],
  "design-pins-boards-data-model": ["design-marketplace-catalog", "design-metadata-catalog-schema-registry", "design-distributed-kv-store", "design-local-business-reviews"],
  "design-visual-search": ["design-search-typeahead", "design-ml-evaluation-platform", "design-pinterest-home-feed", "design-media-migration-gpu-pipeline"],
  "design-blob-storage": ["design-cloud-photo-sync", "design-file-sync-service", "design-image-upload-serving", "design-distributed-kv-store", "design-multi-tenant-analytics-platform"],
  "design-media-migration-gpu-pipeline": ["design-blob-storage", "design-ml-evaluation-platform", "design-video-sharing-platform"],
  "design-ml-evaluation-platform": ["design-visual-search", "design-media-migration-gpu-pipeline", "design-query-execution-service"],
  "design-cloud-photo-sync": ["design-file-sync-service", "design-blob-storage", "design-wallpaper-sync", "design-image-upload-serving"],
  "design-centralized-logging": ["design-audit-log-service", "design-distributed-metrics-system", "design-client-logging-library", "design-ads-event-reporting"],
  "design-wallpaper-sync": ["design-cloud-photo-sync", "design-file-sync-service", "design-client-logging-library", "design-music-streaming-frontend"],
  "design-election-voting-apis": ["design-wallet-monolith-migration", "two-phase-commit-explained", "design-rpc-layer-over-rest", "design-audit-log-service"],
  "design-ad-click-aggregator": ["design-ads-event-reporting", "design-rate-limiter", "design-distributed-metrics-system", "design-count-nodes-in-server-tree"],
  "design-file-sync-service": ["design-cloud-photo-sync", "design-blob-storage", "design-wallpaper-sync"],
  "design-disk-based-inventory": ["design-distributed-kv-store", "design-multi-tenant-analytics-platform", "design-blob-storage"],
  "design-digit-square-service": ["design-url-shortener", "design-rate-limiter", "design-token-service-client"],
  "design-video-sharing-platform": ["design-image-upload-serving", "design-music-streaming-frontend", "design-blob-storage", "design-photo-sharing-frontend"],
  "design-marketplace-catalog": ["design-pins-boards-data-model", "design-catalog-update-pipeline", "design-search-typeahead", "design-metadata-catalog-schema-registry"],
  "design-smartwatch-sensor-subsystem": ["design-wallpaper-sync", "design-client-logging-library"],
  "design-local-business-reviews": ["design-news-feed", "design-search-typeahead", "design-marketplace-catalog", "design-pins-boards-data-model"],
  "design-wallet-monolith-migration": ["two-phase-commit-explained", "design-election-voting-apis", "design-cloud-queue-service", "design-global-quota-system"],
  "design-autocomplete-frontend": ["design-search-typeahead", "design-data-table-component", "design-photo-sharing-frontend"],
  "design-music-streaming-frontend": ["design-video-sharing-platform", "design-photo-sharing-frontend", "design-wallpaper-sync", "design-collaborative-spreadsheet"],
  "design-photo-sharing-frontend": ["design-image-upload-serving", "design-news-feed", "design-music-streaming-frontend", "design-data-table-component"],
  "design-distributed-job-scheduler": ["design-cloud-queue-service", "design-ticket-to-pull-request-pipeline", "design-multi-core-startup-scheduler", "design-query-execution-service", "design-cluster-control-plane"],
  "design-distributed-kv-store": ["design-blob-storage", "raft-explained", "design-disk-based-inventory", "design-url-shortener", "design-cluster-control-plane"],
  "design-acl-check-service": ["design-token-service-client", "design-api-with-flaky-identity-provider", "design-rate-limiter", "design-global-quota-system"],
  "design-cloud-queue-service": ["design-distributed-job-scheduler", "design-count-nodes-in-server-tree", "design-ticket-to-pull-request-pipeline", "design-catalog-update-pipeline"],
  "design-cluster-control-plane": ["raft-explained", "design-distributed-job-scheduler", "design-multi-core-startup-scheduler", "design-distributed-kv-store"],
  "design-audit-log-service": ["design-centralized-logging", "design-election-voting-apis", "design-metadata-catalog-schema-registry", "design-distributed-metrics-system"],
  "design-ticket-to-pull-request-pipeline": ["design-query-execution-service", "design-cloud-queue-service", "design-distributed-job-scheduler", "design-catalog-update-pipeline"],
  "design-rpc-layer-over-rest": ["design-token-service-client", "design-api-with-flaky-identity-provider", "design-client-logging-library", "design-count-nodes-in-server-tree"],
  "design-client-logging-library": ["design-centralized-logging", "design-rpc-layer-over-rest", "design-token-service-client", "design-wallpaper-sync"],
  "design-token-service-client": ["design-api-with-flaky-identity-provider", "design-acl-check-service", "design-rpc-layer-over-rest", "design-client-logging-library"],
  "design-global-quota-system": ["design-rate-limiter", "design-acl-check-service", "design-multi-tenant-analytics-platform", "design-ad-click-aggregator"],
  "design-distributed-metrics-system": ["design-centralized-logging", "design-ads-event-reporting", "design-audit-log-service", "design-ad-click-aggregator"],
  "design-web-crawler": ["design-url-shortener", "design-distributed-job-scheduler", "design-cloud-queue-service"],
  "design-count-nodes-in-server-tree": ["design-cloud-queue-service", "design-rpc-layer-over-rest", "design-cluster-control-plane", "design-ad-click-aggregator"],
  "two-phase-commit-explained": ["raft-explained", "design-wallet-monolith-migration", "design-distributed-kv-store", "design-election-voting-apis"],
  "raft-explained": ["two-phase-commit-explained", "design-cluster-control-plane", "design-distributed-kv-store"],
  "design-query-execution-service": ["design-ticket-to-pull-request-pipeline", "design-multi-tenant-analytics-platform", "design-distributed-job-scheduler", "design-ml-evaluation-platform"],
  "design-multi-tenant-analytics-platform": ["design-query-execution-service", "design-metadata-catalog-schema-registry", "design-materialized-view-dag-cache", "design-blob-storage", "design-global-quota-system"],
  "design-metadata-catalog-schema-registry": ["design-multi-tenant-analytics-platform", "design-materialized-view-dag-cache", "design-marketplace-catalog", "design-pins-boards-data-model"],
  "design-materialized-view-dag-cache": ["design-multi-tenant-analytics-platform", "design-metadata-catalog-schema-registry", "design-multi-core-startup-scheduler", "design-query-execution-service"],
  "design-multi-core-startup-scheduler": ["design-distributed-job-scheduler", "design-materialized-view-dag-cache", "design-cluster-control-plane"],
  "design-api-with-flaky-identity-provider": ["design-token-service-client", "design-acl-check-service", "design-rpc-layer-over-rest"],
  "design-collaborative-spreadsheet": ["design-data-table-component", "design-materialized-view-dag-cache", "design-music-streaming-frontend"],
  "design-data-table-component": ["design-collaborative-spreadsheet", "design-autocomplete-frontend", "design-photo-sharing-frontend"],
  "design-flash-sale-virtual-queue": ["design-global-quota-system", "design-rate-limiter", "design-cloud-queue-service", "design-disk-based-inventory"],
  "design-microblogging-dashboard": ["design-news-feed", "design-pinterest-home-feed", "design-notification-system"],
  "design-product-browse-and-search": ["design-marketplace-catalog", "design-search-typeahead", "design-visual-search", "design-local-business-reviews"],
  "design-multi-game-leaderboard": ["design-distributed-kv-store", "design-ad-click-aggregator", "design-global-quota-system"],
  "design-personalized-recommendations": ["design-pinterest-home-feed", "design-visual-search", "design-news-feed", "design-ml-evaluation-platform"],
  "design-clickstream-pipeline": ["design-ads-event-reporting", "design-distributed-metrics-system", "design-centralized-logging", "design-hybrid-analytics-pipeline"],
  "design-hybrid-analytics-pipeline": ["design-clickstream-pipeline", "design-multi-tenant-analytics-platform", "design-metadata-catalog-schema-registry"],
  "design-shopping-cart-frontend": ["design-feature-flags-frontend", "design-photo-sharing-frontend", "design-data-table-component", "design-autocomplete-frontend"],
  "design-feature-flags-frontend": ["design-shopping-cart-frontend", "design-token-service-client", "design-client-logging-library"],
  "design-batch-writer": ["design-client-logging-library", "design-cloud-queue-service", "design-token-service-client", "design-rpc-layer-over-rest"],
  "design-content-moderation-pipeline": ["design-media-migration-gpu-pipeline", "design-ml-evaluation-platform", "design-distributed-job-scheduler", "design-video-sharing-platform", "design-ai-qa-pipeline"],
  "design-payment-holds-and-settlement": ["design-wallet-monolith-migration", "two-phase-commit-explained", "design-ticket-booking-on-sale", "design-flash-sale-virtual-queue"],
  "design-ticket-booking-on-sale": ["design-flash-sale-virtual-queue", "design-payment-holds-and-settlement", "design-rate-limiter", "design-overload-protection"],
  "design-top-songs-by-country": ["design-recent-likes-and-trending", "design-multi-game-leaderboard", "design-ad-click-aggregator", "design-ads-event-reporting"],
  "design-recent-likes-and-trending": ["design-top-songs-by-country", "design-ad-click-aggregator", "design-multi-game-leaderboard", "design-distributed-metrics-system"],
  "design-realtime-auction": ["design-payment-holds-and-settlement", "design-live-comment-overlay", "design-ticket-booking-on-sale", "design-cloud-queue-service"],
  "design-live-comment-overlay": ["design-notification-system", "design-realtime-auction", "design-news-feed", "design-video-sharing-platform"],
  "design-video-keyword-review-system": ["design-catalog-update-pipeline", "design-file-sync-service", "design-content-moderation-pipeline", "design-visual-search"],
  "design-ai-qa-pipeline": ["design-rag-agent-system", "design-ticket-to-pull-request-pipeline", "design-ml-evaluation-platform", "design-content-moderation-pipeline"],
  "design-overload-protection": ["design-rate-limiter", "design-global-quota-system", "cache-stampede-on-hot-key", "design-api-with-flaky-identity-provider"],
  "design-rag-agent-system": ["design-ai-qa-pipeline", "design-ticket-to-pull-request-pipeline", "design-search-typeahead", "design-ml-evaluation-platform"],
  "cache-stampede-on-hot-key": ["design-overload-protection", "redis-persistence-and-scaling-explained", "design-rate-limiter", "design-distributed-kv-store"],
  "tcp-vs-udp-explained": ["tcp-three-way-handshake-explained", "http-versions-and-grpc-explained", "tls-handshake-explained"],
  "tcp-three-way-handshake-explained": ["tcp-vs-udp-explained", "tls-handshake-explained", "http-versions-and-grpc-explained"],
  "http-versions-and-grpc-explained": ["rest-websocket-sse-compared", "tcp-vs-udp-explained", "tls-handshake-explained", "kubernetes-request-path-explained"],
  "kubernetes-request-path-explained": ["http-versions-and-grpc-explained", "slow-backend-triage", "design-cluster-control-plane"],
  "kafka-delivery-semantics-explained": ["design-cloud-queue-service", "two-phase-commit-explained", "design-clickstream-pipeline", "cap-theorem-explained"],
  "tls-handshake-explained": ["tcp-three-way-handshake-explained", "http-versions-and-grpc-explained", "tcp-vs-udp-explained"],
  "virtual-memory-explained": ["disk-full-troubleshooting", "slow-backend-triage"],
  "rest-websocket-sse-compared": ["http-versions-and-grpc-explained", "design-live-comment-overlay", "design-rag-agent-system"],
  "cap-theorem-explained": ["raft-explained", "two-phase-commit-explained", "design-distributed-kv-store", "kafka-delivery-semantics-explained"],
  "redis-persistence-and-scaling-explained": ["cache-stampede-on-hot-key", "design-distributed-kv-store", "cap-theorem-explained"],
  "disk-full-troubleshooting": ["slow-backend-triage", "virtual-memory-explained", "design-centralized-logging"],
  "slow-backend-triage": ["disk-full-troubleshooting", "design-overload-protection", "kubernetes-request-path-explained", "design-distributed-metrics-system"],
  "design-internal-ai-workflow-system": ["design-rag-agent-system", "design-ai-qa-pipeline", "design-authorization-and-audit-logging", "design-audit-log-service"],
  "design-order-execution-system": ["design-payment-holds-and-settlement", "design-stock-quote-api", "design-realtime-auction", "design-distributed-job-scheduler"],
  "design-stock-quote-api": ["design-order-execution-system", "design-distributed-metrics-system", "design-live-comment-overlay", "design-notification-system"],
  "design-authorization-and-audit-logging": ["design-audit-log-service", "design-secure-trading-app", "design-internal-ai-workflow-system"],
  "design-secure-trading-app": ["design-authorization-and-audit-logging", "design-order-execution-system", "design-payment-holds-and-settlement"],
};

/**
 * A problem's curated neighbours, own list first and then the problems
 * that list it, without repeats. Slugs only; the caller drops any that no
 * longer resolve.
 */
export function curatedNeighbours(slug: string): string[] {
  const out = new Set(curatedSimilar[slug] ?? []);
  for (const [other, list] of Object.entries(curatedSimilar)) {
    if (other !== slug && list.includes(slug)) out.add(other);
  }
  out.delete(slug);
  return [...out];
}

/** Fails the seed on a stale slug, a cross-category pair or a self-reference. */
export function checkCuratedSimilar(problems: readonly Problem[]): void {
  const category = new Map(problems.map((p) => [p.slug, p.category]));
  for (const [slug, list] of Object.entries(curatedSimilar)) {
    const own = category.get(slug);
    if (own === undefined) {
      throw new Error(`similar-curated: no problem has the slug "${slug}"`);
    }
    for (const other of list) {
      if (other === slug) {
        throw new Error(`similar-curated: "${slug}" lists itself`);
      }
      const theirs = category.get(other);
      if (theirs === undefined) {
        throw new Error(
          `similar-curated: "${slug}" lists an unknown problem "${other}"`,
        );
      }
      if (theirs !== own) {
        throw new Error(
          `similar-curated: "${slug}" (${own}) lists "${other}" (${theirs})`,
        );
      }
    }
  }
}
