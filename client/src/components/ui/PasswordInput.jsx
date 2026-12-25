import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const PasswordInput = ({
  label = "Password",
  id = "password",
  placeholder = "Enter your password",
  ...props
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="w-full space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-text-primary"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          className="
            w-full rounded-md border border-border
            bg-surface px-3.5 py-3 pr-11
            text-sm text-text-primary
            placeholder:text-text-muted
            outline-none transition-colors duration-normal
            focus:border-primary
          "
          {...props}
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="
            absolute right-3 top-1/2 -translate-y-1/2
            text-text-muted transition-colors
            hover:text-text-primary
          "
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
};

export default PasswordInput;
