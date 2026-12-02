import { rootApi } from "./rootApi";

export const friendApi = rootApi.injectEndpoints({
  endpoints: (builder) => {
    return {
      sendFriendRequest: builder.mutation({
        query: (userId) => ({
          url: `/user/api/v1/friend-request/request/${encodeURIComponent(userId)}`,
          method: "POST",
        }),
        invalidatesTags: (result, error, args) => [
          { type: "USERS", id: args },
          { type: "GET_USER_INFO_BY_ID", id: result?.data?.id },
        ],
      }),
      getPendingFriendRequests: builder.query({
        query: ({ status = "PENDING", sort, page = 1, size = 10 } = {}) => {
          return {
            url: "/user/api/v1/friend-request/list",
            params: { status, sort, page, size },
          };
        },
        providesTags: (result) => {
          const requests = result?.data?.friendRequests ?? [];

          return [
            ...requests.map(({ id }) => ({
              type: "PENDING_FRIEND_REQUEST",
              id,
            })),
            {
              type: "PENDING_FRIEND_REQUEST",
              id: "LIST",
            },
          ];
        },
      }),
      acceptFriendRequest: builder.mutation({
        query: (userId) => ({
          url: `/user/api/v1/friend-request/accept/${encodeURIComponent(userId)}`,
          method: "POST",
        }),

        invalidatesTags: (result, error, userId) => [
          { type: "USERS", id: userId },
          { type: "PENDING_FRIEND_REQUEST", id: "LIST" },
        ],
      }),
      rejectFriendRequest: builder.mutation({
        query: (userId) => ({
          url: `/user/api/v1/friend-request/reject/${encodeURIComponent(userId)}`,
          method: "POST",
        }),

        invalidatesTags: (result, error, userId) => [
          { type: "USERS", id: userId },
          { type: "PENDING_FRIEND_REQUEST", id: "LIST" },
        ],
      }),
      getFriends: builder.query({
        query: ({ sort, page = 1, size = 10 } = {}) => {
          return {
            url: "/user/api/v1/friend",
            params: { sort, page, size },
          };
        },
        providesTags: (result) => {
          const requests = result?.data?.friends ?? [];

          return [
            ...requests.map(({ id }) => ({
              type: "GET_FRIENDS",
              id,
            })),
            {
              type: "GET_FRIENDS",
              id: "LIST",
            },
          ];
        },
      }),
      getFriendsByUserId: builder.query({
        query: ({ userId, sort, page = 1, size = 10 } = {}) => {
          return {
            url: `/user/api/v1/friendship/${userId}`,
            params: { sort, page, size },
          };
        },
        providesTags: (result) => {
          const requests = result?.data?.friendRequests ?? [];

          return [
            ...requests.map(({ id }) => ({
              type: "GET_FRIENDS",
              id,
            })),
            {
              type: "GET_FRIENDS",
              id: "LIST",
            },
          ];
        },
        transformResponse: (response) => response?.data ?? response,
      }),
    };
  },
});

export const {
  useSendFriendRequestMutation,
  useGetPendingFriendRequestsQuery,
  useAcceptFriendRequestMutation,
  useRejectFriendRequestMutation,
  useGetFriendsQuery,
  useGetFriendsByUserIdQuery,
} = friendApi;
