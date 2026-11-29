import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { PageState } from "@/components/templates/page-state";

import { BehaviorShowcase } from "./behavior-showcase";
import { BrokenOnClient, FrameShowcase } from "./frame-showcase";
import { GridShowcase } from "./grid-showcase";
import { TaoMoiAShowcase } from "./tao-moi-a-showcase";
import { TaoMoiShowcase } from "./tao-moi-showcase";
import { ThemCanShowcase } from "./them-can-showcase";

const FRAME_SLUG = "khung-va-giao-dien";
const GRID_SLUG = "luoi-va-o-theo-kieu";
const BEHAVIOR_SLUG = "hanh-vi-trong-luoi-khung";
const THEM_CAN_SLUG = "them-can";
const TAO_MOI_SLUG = "tao-moi";
const TAO_MOI_A_SLUG = "tao-moi-a";
const SLOW_MS = 4000;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await params).slug };
}

/** Development-only clickable prototype, opened by the kit's design pass as /proto/<slug>. */
export default async function ProtoPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const { slug } = await params;
  const { state, columns, permission, role, khoi, loi, luc } = await searchParams;
  if (slug === TAO_MOI_A_SLUG) {
    return (
      <TaoMoiAShowcase
        luc={typeof luc === "string" ? luc : undefined}
        lead={role === "lead"}
        khoi={typeof khoi === "string" ? khoi : undefined}
      />
    );
  }
  if (slug === TAO_MOI_SLUG) {
    return (
      <TaoMoiShowcase
        loi={typeof loi === "string" ? loi : undefined}
        luc={typeof luc === "string" ? luc : undefined}
      />
    );
  }
  if (slug === THEM_CAN_SLUG) {
    return (
      <>
        <PageHeader title="Bản mẫu Thêm căn" />
        <ThemCanShowcase
          state={typeof state === "string" ? state : undefined}
          lead={role === "lead"}
          khoi={typeof khoi === "string" ? khoi : undefined}
        />
      </>
    );
  }
  if (slug === BEHAVIOR_SLUG) {
    return (
      <>
        <PageHeader title="Bản mẫu hành vi" />
        <BehaviorShowcase
          state={typeof state === "string" ? state : undefined}
          denied={permission === "denied"}
        />
      </>
    );
  }
  if (slug === GRID_SLUG) {
    return (
      <>
        <PageHeader title="Bản mẫu Lưới" />
        <GridShowcase
          state={typeof state === "string" ? state : undefined}
          few={columns === "few"}
        />
      </>
    );
  }
  if (slug !== FRAME_SLUG) return <PageHeader title={slug} />;

  if (state === "slow") await new Promise((resolve) => setTimeout(resolve, SLOW_MS));
  if (state === "session-expired") {
    return <PageState kind="session-expired" returnTo={`/proto/${slug}?state=session-expired`} />;
  }
  return (
    <>
      {state === "error" ? <BrokenOnClient /> : null}
      <PageHeader title="Bản mẫu khung" />
      <FrameShowcase slug={slug} />
    </>
  );
}
