import Header from "@components/Header";
import { saveUserInfo } from "@redux/slices/authSlice";
import { useGetAuthUserQuery } from "@services/rootApi";
import { AuthContext } from "react-oauth2-code-pkce";
import { useContext, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import SocketProvider from "@context/SocketProvider";

const ProtectedLayout = () => {
  const { token, loginInProgress } = useContext(AuthContext);
  const dispatch = useDispatch();
  const accessToken = useSelector((state) => state.auth.accessToken);
  const response = useGetAuthUserQuery(undefined, {
    skip: loginInProgress || !accessToken,
  });
  const isAuthenticated = Boolean(token || accessToken);

  useEffect(() => {
    if (response.isSuccess) {
      dispatch(saveUserInfo(response.data));
    }
  }, [response.isSuccess, response.data, dispatch]);

  if (loginInProgress || (response.isLoading && !response.currentData)) {
    return <p>Loading...</p>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (response.error?.status === 401) {
    return <Navigate to="/login" replace />;
  }

  if (response.isError) {
    return (
      <p role="alert">
        Unable to load your account. Please check the identity API and try
        again.
      </p>
    );
  }

  if (!response?.data) {
    return <p role="alert">Your account details are incomplete.</p>;
  }

  return (
    <SocketProvider>
      {" "}
      <div>
        <Header />
        <div className="bg-dark-200">
          <Outlet />
        </div>
      </div>
    </SocketProvider>
  );
};
export default ProtectedLayout;
