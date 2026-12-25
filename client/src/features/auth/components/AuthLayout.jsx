import ThemeToggle from "../../../components/layout/ThemeToggle";

const AuthLayout = ({ children }) => {
  return (
    <main
      className="
      relative flex min-h-screen items-center justify-center
      bg-background px-4 py-10
      text-text-primary
    "
    >
      <div className="absolute right-5 top-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-[420px]">{children}</div>
    </main>
  );
};

export default AuthLayout;
