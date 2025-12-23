import { useEffect, useState } from "react";
import LandingPage from "./Pages/LandingPage";
import TeamAddingPage from "./Pages/TeamAddingPage";
import './App.css'

const App = () => {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const isStarted = localStorage.getItem("tournamentStarted");
    setStarted(isStarted === "true");
  }, []);

  return started ? (
    <LandingPage />
  ) : (
    <TeamAddingPage onStart={() => setStarted(true)} />
  );
};

export default App;
