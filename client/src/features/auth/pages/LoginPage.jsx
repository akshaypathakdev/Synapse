import { Link } from "react-router";

import AuthLayout from "../components/AuthLayout";
import AuthFormHeader from "../components/AuthFormHeader";

import Input from "../../../components/ui/Input";
import PasswordInput from "../../../components/ui/PasswordInput";
import Button from "../../../components/ui/Button";

import useLogin from "../hooks/useLogin";

const LoginPage = () => {
  const { formData, loading, error, handleChange, handleSubmit } = useLogin();

  return (
    <AuthLayout>
      <AuthFormHeader
        title="Welcome back"
        description="Sign in to continue your conversations."
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email or username"
          id="identifier"
          name="identifier"
          placeholder="you@example.com or username"
          autoComplete="username"
          value={formData.identifier}
          onChange={handleChange}
          required
        />

        <PasswordInput
          label="Password"
          id="password"
          name="password"
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <label className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
          <input
            type="checkbox"
            name="rememberMe"
            checked={formData.rememberMe}
            onChange={handleChange}
            className="h-4 w-4 accent-primary"
          />
          Remember me
        </label>

        {error && (
          <p className="text-sm text-red-500" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-text-secondary">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-medium text-primary transition-colors hover:text-primary-hover"
        >
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
