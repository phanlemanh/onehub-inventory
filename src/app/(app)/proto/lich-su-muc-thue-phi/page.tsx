import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";

import { PROTO_COPY } from "./copy";
import { FeeVersionsShowcase, type Layout, type SampleCompany } from "./showcase";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { title: PROTO_COPY.title };

/**
 * Development-only clickable prototype of row 19b (lich-su-muc-thue-phi) for its scope gate: the «Các mức đã áp» frame
 * of the fee part and the net-to-seller line of the unit record. `?san=A|C|D` fixes the sample company for screenshots.
 */
export default async function FeeVersionsProtoPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const { san, loi } = await searchParams;
  const layout: Layout = loi === "B" ? "B" : "A";
  const company: SampleCompany = san === "C" || san === "D" ? san : "A";
  return (
    <>
      <PageHeader title={PROTO_COPY.title} />
      <FeeVersionsShowcase initial={company} layout={layout} />
    </>
  );
}
