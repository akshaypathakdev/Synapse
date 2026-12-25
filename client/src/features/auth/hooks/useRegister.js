import { useState } from "react";
import { useNavigate } from "react-router";

import { authService } from "../services/auth.service";

const INITIAL_FORM_DATA = {
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
};

const useRegister = () => {
    const navigate = useNavigate();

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

        // Clear previous error when user edits the form
        if (error) setError("");
    };

    // Submit registration form
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const { fullName, username, email, password, confirmPassword } =
            formData;

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await authService.register({
                fullName,
                username,
                email,
                password,
            });

            navigate("/login", {
                state: {
                    message: "Account created successfully. Please sign in.",
                },
            });
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to create your account. Please try again.",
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

export default useRegister;