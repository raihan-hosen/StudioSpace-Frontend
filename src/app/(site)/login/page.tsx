import { safeRedirectPath } from "@studiospace/shared";

import { LoginForm } from "@/components/login-form";

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <LoginForm
      redirect={safeRedirectPath(firstParam(params.redirect))}
      initialError={firstParam(params.error)}
    />
  );
}
