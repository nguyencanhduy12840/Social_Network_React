import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logOut } from "@redux/slices/authSlice";
import { Mutex } from "async-mutex";
const mutex = new Mutex();
const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.accessToken;

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQuery = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    api.dispatch(logOut());

    window.dispatchEvent(new Event("auth:session-expired"));
  }

  return result;
};

export const rootApi = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: [
    "POSTS",
    "USERS",
    "PENDING_FRIEND_REQUEST",
    "CONVERSATIONS",
    "MESSAGES",
  ],
  // refetchOnFocus: true,
  // refetchOnReconnect: true,
  endpoints: (builder) => {
    return {
      register: builder.mutation({
        query: ({ fullName, email, password }) => ({
          url: "/signup",
          method: "POST",
          body: { fullName, email, password },
        }),
      }),
      getAuthUser: builder.query({
        query: () => "/user/api/v1/users/account/detail",
        providesTags: [{ type: "GET_AUTH_USER" }],
      }),
      searchUsers: builder.query({
        query: ({ page = 1, size = 10, searchQuery = "" } = {}) => {
          return {
            url: "/user/api/v1/users/account/search",
            params: { searchQuery, page, size },
          };
        },
        transformResponse: (response) => response?.data ?? response,
        providesTags: (result) =>
          result
            ? [
                ...result.users.map(({ id }) => ({ type: "USERS", id })),
                { type: "USERS", id: "LIST" },
              ]
            : [{ type: "USERS", id: "LIST" }],
      }),
    };
  },
});

export const { useRegisterMutation, useGetAuthUserQuery, useSearchUsersQuery } =
  rootApi;
