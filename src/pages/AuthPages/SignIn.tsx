import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignInForm from "../../components/auth/SignInForm";
import { Navigate } from "react-router";
import { isAuthenticated } from "../../lib/auth";

export default function SignIn() {
  if (isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <PageMeta
        title="Sign In | SpeakEZ Admin"
        description="SpeakEZ Admin 로그인 페이지"
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
