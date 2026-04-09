import { Navigate } from "react-router";
import type React from "react";
import { isAuthenticated } from "../../lib/auth";

type Props = {
  children: React.ReactNode;
};

export default function RequireAuth({ children }: Props) {
  if (!isAuthenticated()) {
    return <Navigate to="/signin" replace />;
  }
  return <>{children}</>;
}
