"use server";

import {
  adminAuthIsConfigured,
  clearAdminSession,
  createAdminSession,
  credentialsAreValid,
} from "@/lib/admin-auth";
import { redirect } from "next/navigation";

export interface AdminLoginState {
  error: string;
}

export async function loginAdmin(
  _previousState: AdminLoginState,
  formData: FormData
): Promise<AdminLoginState> {
  if (!adminAuthIsConfigured()) {
    return { error: "Admin login is not configured." };
  }

  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");

  if (!username || !password) {
    return { error: "Enter both username and password." };
  }

  if (!credentialsAreValid(username, password)) {
    return { error: "Incorrect username or password." };
  }

  createAdminSession();
  redirect("/admin");
}

export async function logoutAdmin() {
  clearAdminSession();
  redirect("/admin");
}
