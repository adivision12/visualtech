// app/account/page.tsx
import { redirect } from "next/navigation";
import { getUser } from "@/lib/user";

export default async function Page() {
  const user = await getUser(); // asks the database
  if (!user) redirect("/login");
  return <h1>Hello, {user.name}</h1>;
}
