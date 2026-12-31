import { Suspense } from "react";
import SignInForm from "@/modules/signin/templates";

export default function SignInPage() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}
