import AdministratorDetailPage from "@/modules/superadmin/templates/AdministratorDetailPage";

export const instant = false;

export default async function SuperAdminAdministratorDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdministratorDetailPage tenantId={id} />;
}
