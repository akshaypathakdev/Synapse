
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import useAuth from "../../../hooks/useAuth.js";

import { authService } from "../services/auth.service";

const INITIAL_FORM_DATA = {
    identifier: "",
    password: "",
    rememberMe: false,
};

const useLogin = () => {
    const { setUser } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState(INITIAL_FORM_DATA);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));

        if (error) setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const { identifier, password, rememberMe } = formData;

        try {
            setLoading(true);

            const isEmail = identifier.includes("@");

            const credentials = {
                ...(isEmail
                    ? { email: identifier }
                    : { username: identifier }),
                password,
                rememberMe,
            };

            const response = await authService.login(credentials);

            setUser(response.data.user);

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
