import { lazy, Suspense } from "react";
import "./App.css";
import "./components/styles/Zoom.css";
import Particles from "./components/Particles";
import ThemeSwitcher from "./components/ThemeSwitcher";

const CharacterModel = lazy(() => import("./components/Character"));
const MainContainer = lazy(() => import("./components/MainContainer"));
import { LoadingProvider } from "./context/LoadingProvider";

const App = () => {
  return (
    <>
      <Particles />
      <ThemeSwitcher />
      <LoadingProvider>
        <Suspense>
          <MainContainer>
            <Suspense>
              <CharacterModel />
            </Suspense>
          </MainContainer>
        </Suspense>
      </LoadingProvider>
    </>
  );
};

export default App;
