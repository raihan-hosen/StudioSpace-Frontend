import { redirect } from "next/navigation";

/** The listing form now lives at /add-studio. */
export default function AddStudioRedirect() {
  redirect("/add-studio");
}
