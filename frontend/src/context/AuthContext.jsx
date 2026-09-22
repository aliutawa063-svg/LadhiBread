import {
  createContext,
  useContext,
  useState,
} from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem(
      "ladhibread_user"
    );

    return savedUser
      ? JSON.parse(savedUser)
      : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem(
      "ladhibread_token"
    );
  });

  function login(userData, accessToken) {
    setUser(userData);
    setToken(accessToken);

    localStorage.setItem(
      "ladhibread_user",
      JSON.stringify(userData)
    );

    localStorage.setItem(
      "ladhibread_token",
      accessToken
    );
  }

function updateUser(updatedData) {
  const updatedUser = {
    ...user,
    ...updatedData,
  };

  setUser(updatedUser);

  localStorage.setItem(
    "ladhibread_user",
    JSON.stringify(updatedUser)
  );
}

  function logout() {
    setUser(null);
    setToken(null);

    localStorage.removeItem(
      "ladhibread_user"
    );

    localStorage.removeItem(
      "ladhibread_token"
    );
  }

  const isLoggedIn = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoggedIn,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}