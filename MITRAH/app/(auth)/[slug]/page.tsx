import { Suspense } from "react";
import { redirect } from "next/navigation";

async function TenantSlugRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/${slug}/sign-in`);
  return null;
}

export default function TenantSlugRootPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <TenantSlugRedirect params={params} />
    </Suspense>
  );
}
