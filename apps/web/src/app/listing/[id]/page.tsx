import { Suspense } from "react";
import ListingDetailClient from "./ListingDetailClient";

type PageProps = { params: Promise<{ id: string }> };

export default function ListingDetailPage(props: PageProps) {
  return (
    <Suspense fallback={<main style={{ padding: "var(--space-md)" }}>Loading listing...</main>}>
      <ListingDetailClient {...props} />
    </Suspense>
  );
}
