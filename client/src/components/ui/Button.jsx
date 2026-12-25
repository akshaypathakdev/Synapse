const Button = ({
  children,
  type = "button",
  disabled = false,
  className = "",
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`
        flex w-full items-center justify-center
        rounded-md bg-primary px-4 py-3
        text-sm font-medium text-white
        transition-colors duration-normal
        hover:bg-primary-hover
        active:bg-primary-active
        disabled:cursor-not-allowed disabled:opacity-60
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
