import { Suspense } from "react";
import RegisterForm from "@/modules/signup/templates";

async function TenantRegisterContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <RegisterForm tenantSlug={slug} />;
}

export default function TenantRegisterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <TenantRegisterContent params={params} />
    </Suspense>
  );
}
