import { Suspense } from "react";
import SignInForm from "@/modules/signin/templates";

async function TenantSignInContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SignInForm tenantSlug={slug} />;
}

export default function TenantSignInPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <TenantSignInContent params={params} />
    </Suspense>
  );
}
