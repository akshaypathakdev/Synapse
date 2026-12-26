import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import useAuth from "../../../hooks/useAuth.js";

import { authService } from "../services/auth.service";

const INITIAL_FORM_DATA = {
    identifier: "",
    password: "",
};

const useLogin = () => {
    const { setUser } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    // Form state
    const [formData, setFormData] = useState(INITIAL_FORM_DATA);

    // UI state
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Update form fields
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        if (error) setError("");
    };

    // Submit login form
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const { identifier, password } = formData;

        try {
            setLoading(true);

            const isEmail = identifier.includes("@");

            const credentials = {
                ...(isEmail
                    ? { email: identifier }
                    : { username: identifier }),
                password,
            };

            const response = await authService.login(credentials);

            setUser(response.data.data.user);

            navigate(location.state?.from?.pathname || "/chat", {
                replace: true,
            });
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to sign in. Please check your credentials.",
            );
        } finally {
            setLoading(false);
        }
    };

    return {
        formData,
        loading,
        error,
        handleChange,
        handleSubmit,
    };
};

export default useLogin;