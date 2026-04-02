import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase/server";
import type { User } from "@aigardenplanner/types";

export async function getSession() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}

export async function requireAuth(): Promise<User> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return {
    id: session.user.id,
    email: session.user.email ?? "",
    createdAt: new Date(session.user.created_at),
  };
}
