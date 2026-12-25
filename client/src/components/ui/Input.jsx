const Input = ({ label, id, type = "text", placeholder, ...props }) => {
  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-text-primary"
        >
          {label}
        </label>
      )}

      <input
        id={id}
        type={type}
        placeholder={placeholder}
        className="
          w-full rounded-md border border-border
          bg-surface px-3.5 py-3
          text-sm text-text-primary
          placeholder:text-text-muted
          outline-none transition-colors duration-normal
          focus:border-primary
        "
        {...props}
      />
    </div>
  );
};

export default Input;
