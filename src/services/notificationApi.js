import { rootApi } from "./rootApi";

export const notificationApi = rootApi.injectEndpoints({
  endpoints: (builder) => {
    return {
      getNotifications: builder.query({
        query: () => {
          return {
            url: "/notification/api/v1/notifications",
            method: "GET",
          };
        },
        providesTags: (result) => {
          const requests = result?.data ?? [];

          return [
            ...requests.map(({ id }) => ({
              type: "GET_NOTIFICATIONS",
              id,
            })),
            {
              type: "GET_NOTIFICATIONS",
              id: "LIST",
            },
          ];
        },
      }),
      createNotification: builder.mutation({
        query: ({ userId, postId, notificationType, notificationTypeId }) => ({
          url: `/notification`,
          method: "POST",
          body: {
            userId,
            postId,
            notificationType,
            notificationTypeId,
          },
        }),

        // invalidatesTags: (result, error, userId) => [
        //   { type: "USERS", id: userId },
        //   { type: "PENDING_FRIEND_REQUEST", id: "LIST" },
        // ],
      }),
    };
  },
});

export const { useGetNotificationsQuery, useCreateNotificationMutation } =
  notificationApi;
