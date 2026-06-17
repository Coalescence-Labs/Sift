export * from "./adapters/types";
export * from "./adapters/errors";
export { MockAdapter } from "./adapters/mock/mock.adapter";
export { BridgeResoAdapter } from "./adapters/bridge/bridge.adapter";
export { ListingsProvider } from "./providers/listings-provider";
export { createListingsProvider } from "./providers/create-provider";
export { toApiListing, toApiListings } from "./providers/to-api-listing";

export { sfMockListings } from "./mock/sf-listings";
export { processIncomingListings } from "./ingestion/listingIngestion";
export type { ListingIngestionResult, ListingIngestionOptions } from "./ingestion/listingIngestion";

/** @deprecated Use ListingSourceAdapter from adapters/types instead */
export type { SourceAdapter } from "./sources/base";
