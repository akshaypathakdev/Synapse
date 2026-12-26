import { ThemeProvider } from "./context/ThemeContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

import AppRoutes from "./routes/AppRoutes.jsx";

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
      return context;
    </ThemeProvider>
  );
};

export default App;
