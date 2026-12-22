import { BrowserRouter, Routes, Route } from "react-router";

// Temporary component for testing routes
const Home = () => {
  return <h1 className="text-3xl">Welcome to Synapse</h1>;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
