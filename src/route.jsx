import "./index.css";
import { createBrowserRouter, Navigate } from "react-router-dom";
import RootLayout from "@pages/RootLayout";
import { lazy } from "react";

import AuthLayout from "@pages/auth/AuthLayout";
import Login from "./Login";
import RegisterPage from "@pages/auth/RegisterPage";

import ProtectedLayout from "@pages/ProtectedLayout";
import MessagePage from "@pages/MessagePage";
import SearchUsersPage from "@pages/SearchUsersPage";
import About from "@pages/UserProfile/About";
import FriendList from "@pages/UserProfile/FriendList";
import AccountSettings from "@pages/AccountSettings";
import ChatDetail from "@components/Messages/ChatDetail";

const HomePage = lazy(() => import("@pages/HomePage"));

const UserProfilePage = lazy(() => import("@pages/UserProfile/UserProfile"));

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <ProtectedLayout />,
        children: [
          {
            path: "/",
            element: <HomePage />,
          },
          {
            path: "/messages",
            element: <MessagePage />,
            children: [
              {
                path: ":userId",
                element: <ChatDetail />,
              },
            ],
          },
          {
            path: "/search/users",
            element: <SearchUsersPage />,
          },
          {
            path: "/users/:userId",
            element: <UserProfilePage />,
            children: [
              {
                index: true,
                element: <Navigate to="about" replace />,
              },
              {
                path: "about",
                element: <About />,
              },
              {
                path: "friends",
                element: <FriendList />,
              },
            ],
          },
          {
            path: "/settings",
            children: [{ path: "account", element: <AccountSettings /> }],
          },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          {
            path: "/login",
            element: <Login />,
          },
          {
            path: "/register",
            element: <RegisterPage />,
          },
        ],
      },
    ],
  },
]);
export default router;
