import { useContext, useEffect } from "react";
import { AuthContext } from "react-oauth2-code-pkce";
import { useDispatch } from "react-redux";
import { logOut as logOutAction, login } from "@redux/slices/authSlice";

const AuthBridge = () => {
  const dispatch = useDispatch();

  const { token, logOut } = useContext(AuthContext);

  useEffect(() => {
    console.log("AUTH TOKEN CHANGED:", token);

    if (token) {
      dispatch(
        login({
          accessToken: token,
        }),
      );
    }
  }, [token, dispatch]);

  useEffect(() => {
    const handleSessionExpired = () => {
      console.log("=== SESSION EXPIRED ===");

      dispatch(logOutAction());
      logOut();
    };

    window.addEventListener("auth:session-expired", handleSessionExpired);

    return () => {
      window.removeEventListener("auth:session-expired", handleSessionExpired);
    };
  }, [dispatch, logOut]);

  return null;
};

export default AuthBridge;
