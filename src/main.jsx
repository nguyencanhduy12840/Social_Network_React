import ReactDOM from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router-dom";

import { ThemeProvider } from "@mui/material";

import theme from "./configs/muiConfig";

import { Provider } from "react-redux";
import { persistor, store } from "@redux/store";

import { PersistGate } from "redux-persist/integration/react";
import Dialog from "@components/Dialog";
import { AuthProvider } from "react-oauth2-code-pkce";
import authConfig from "./authConfig";
import AuthBridge from "@components/AuthBridge";
import Loading from "@components/Loading";

import router from "./route";

ReactDOM.createRoot(document.getElementById("root")).render(
  <AuthProvider authConfig={authConfig}>
    <Provider store={store}>
      <PersistGate loading={<Loading />} persistor={persistor}>
        <AuthBridge />
        <ThemeProvider theme={theme}>
          {/* <ModalProvider> */}
          <RouterProvider router={router} />
          <Dialog />
          {/* </ModalProvider> */}
        </ThemeProvider>
      </PersistGate>
    </Provider>
    ,
  </AuthProvider>,
);
