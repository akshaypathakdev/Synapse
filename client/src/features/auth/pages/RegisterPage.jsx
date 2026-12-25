import { Link } from "react-router";

import AuthLayout from "../components/AuthLayout";
import AuthFormHeader from "../components/AuthFormHeader";

import Input from "../../../components/ui/Input";
import PasswordInput from "../../../components/ui/PasswordInput";
import Button from "../../../components/ui/Button";

import useRegister from "../hooks/useRegister";

const RegisterPage = () => {
  const { formData, loading, error, handleChange, handleSubmit } =
    useRegister();

  return (
    <AuthLayout>
      <AuthFormHeader
        title="Create your account"
        description="Get started with Synapse today."
      />

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full name"
          id="fullName"
          name="fullName"
          placeholder="Your full name"
          autoComplete="name"
          value={formData.fullName}
          onChange={handleChange}
          required
        />

        <Input
          label="Username"
          id="username"
          name="username"
          placeholder="Choose a username"
          autoComplete="username"
          value={formData.username}
          onChange={handleChange}
          required
        />

        <Input
          label="Email address"
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <PasswordInput
          label="Password"
          id="password"
          name="password"
          autoComplete="new-password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <PasswordInput
          label="Confirm password"
          id="confirmPassword"
          name="confirmPassword"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
        />

        {error && (
          <p className="text-sm text-red-500" role="alert">
            {error}
          </p>
        )}

        <div className="pt-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </div>
      </form>

      <p className="mt-7 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-primary transition-colors hover:text-primary-hover"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
