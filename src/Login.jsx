import { useContext } from "react";
import { Link, Navigate } from "react-router-dom";
import { AuthContext } from "react-oauth2-code-pkce";

function Login() {
  const { logIn, token, loginInProgress, error } = useContext(AuthContext);

  if (loginInProgress) {
    return <div>Checking authentication...</div>;
  }

  if (token) {
    return <Navigate to="/" replace />;
  }

  return (
    <div>
      <h1>Social App</h1>

      {error && <p role="alert">{error}</p>}
      <button onClick={() => logIn()}>Login with Keycloak</button>
      <p>
        No account yet? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}

export default Login;
