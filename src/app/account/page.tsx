import { AccountView } from "@/components/account-view";
import { RequireAuth } from "@/components/require-auth";

export const metadata = {
  title: "My account — StudioSpace",
};

export default function AccountPage() {
  return (
    <RequireAuth>
      <AccountView />
    </RequireAuth>
  );
}
