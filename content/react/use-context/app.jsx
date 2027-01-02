import { createContext, useContext, useState } from "react";
const UserContext = createContext("nobody");

export default function App() {
  return <UserProvider><Page /></UserProvider>;
}

function UserProvider({ children }) {
  const [user, setUser] = useState("guest");
  const next = user === "guest" ? "Asha" : "guest";
  return (
    <UserContext value={user}>
      {children}
      <button onClick={() => setUser(next)}>
        Switch to {next}
      </button>
    </UserContext>
  );
}

function Page() {
  console.log("Page");
  return <main><h1>Shop</h1><Greeting /></main>;
}

function Greeting() {
  const user = useContext(UserContext);
  console.log("Greeting", user);
  return <p>Hello, {user}</p>;
}
