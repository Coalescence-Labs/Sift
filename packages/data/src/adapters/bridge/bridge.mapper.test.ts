import { describe, expect, it } from "vitest";
import { mapResoProperty } from "./bridge.mapper";

describe("mapResoProperty", () => {
  it("maps RESO property payload to canonical listing", () => {
    const canonical = mapResoProperty({
      ListingKey: "key-1",
      ListPrice: 3500,
      BedroomsTotal: 2,
      BathroomsTotalDecimal: 1.5,
      LivingArea: 900,
      UnparsedAddress: "123 Mission St",
      City: "San Francisco",
      StateOrProvince: "CA",
      PostalCode: "94110",
      Latitude: 37.75,
      Longitude: -122.42,
      PublicRemarks: "Bright loft",
      ListingContractDate: "2026-04-01",
      Media: [{ MediaURL: "https://example.com/img.jpg" }],
    });

    expect(canonical.title).toBe("123 Mission St");
    expect(canonical.price).toBe(3500);
    expect(canonical.imageUrls.length).toBeGreaterThan(0);
  });
});
