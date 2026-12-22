import { safeRedirectPath } from "@studiospace/shared";

import { RegisterForm } from "@/components/register-form";

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <RegisterForm
      redirect={safeRedirectPath(firstParam(params.redirect))}
      initialError={firstParam(params.error)}
    />
  );
}
