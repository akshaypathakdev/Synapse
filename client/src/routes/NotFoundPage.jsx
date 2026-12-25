import { Link } from "react-router";
import { ArrowLeft, MessageCircle } from "lucide-react";

const NotFoundPage = () => {
  return (
    <main
      className="
      flex min-h-screen items-center justify-center
      bg-background px-5 py-10 text-text-primary
    "
    >
      <div className="w-full max-w-md text-center">
        {/* Brand */}
        <div
          className="
          mx-auto flex h-14 w-14 items-center justify-center
          rounded-2xl bg-primary text-2xl font-semibold text-white
        "
        >
          s
        </div>

        <p className="mt-8 text-sm font-semibold tracking-widest text-primary">
          ERROR 404
        </p>

        <h1 className="mt-3 text-4xl font-semibold tracking-tight">
          Page not found
        </h1>

        <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-text-secondary">
          The page you're looking for doesn't exist or may have been moved.
          Let's get you back to your conversations.
        </p>

        <Link
          to="/chat"
          className="
            mx-auto mt-8 inline-flex items-center justify-center gap-2
            rounded-lg bg-primary px-5 py-3
            text-sm font-medium text-white
            transition-colors hover:bg-primary-hover
          "
        >
          <ArrowLeft size={17} />
          Back to Synapse
        </Link>

        <div
          className="
          mt-16 flex items-center justify-center gap-2
          text-xs text-text-muted
        "
        >
          <MessageCircle size={15} />
          Synapse
        </div>
      </div>
    </main>
  );
};

export default NotFoundPage;
