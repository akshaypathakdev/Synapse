import { Outlet } from "react-router";

const AppLayout = () => {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Outlet />
    </div>
  );
};

export default AppLayout;
