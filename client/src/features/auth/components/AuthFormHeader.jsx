const AuthFormHeader = ({ title, description }) => {
  return (
    <div className="mb-8 text-center">
      <div className="mb-7 inline-flex items-center gap-2">
        <div
          className="
          flex h-9 w-9 items-center justify-center
          rounded-xl bg-primary text-lg font-semibold text-white
        "
        >
          s
        </div>

        <span className="text-xl font-semibold tracking-tight text-text-primary">
          synapse
        </span>
      </div>

      <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
        {title}
      </h1>

      <p className="mt-2 text-sm text-text-secondary">{description}</p>
    </div>
  );
};

export default AuthFormHeader;
