import { rootApi } from "./rootApi";

export const userApi = rootApi.injectEndpoints({
  endpoints: (builder) => {
    return {
      getUserInfoById: builder.query({
        query: (userId) => {
          return {
            url: `/user/api/v1/users/account/profile/detail/${userId}`,
            method: "GET",
          };
        },
        providesTags: (result) => {
          const requests = result?.data ?? [];
          return [
            ...requests.map(({ id }) => ({
              type: "GET_USER_INFO_BY_ID",
              id,
            })),
            {
              type: "GET_USER_INFO_BY_ID",
              id: "LIST",
            },
          ];
        },
        transformResponse: (response) => response?.data ?? response,
      }),
      uploadPhoto: builder.mutation({
        query: (formData) => ({
          url: `/user/api/v1/users/account/upload-photo`,
          method: "POST",
          body: formData,
        }),
        invalidatesTags: [
          { type: "GET_AUTH_USER" },
          { type: "GET_USER_INFO_BY_ID" },
        ],

        // invalidatesTags: (result, error, userId) => [
        //   { type: "USERS", id: userId },
        //   { type: "PENDING_FRIEND_REQUEST", id: "LIST" },
        // ],
      }),
      deletePhoto: builder.mutation({
        query: (isCover) => ({
          url: `/user/api/v1/users/account/reset-photo`,
          method: "DELETE",
          body: { isCover },
        }),
        invalidatesTags: [
          { type: "GET_AUTH_USER" },
          { type: "GET_USER_INFO_BY_ID" },
        ],

        // invalidatesTags: (result, error, userId) => [
        //   { type: "USERS", id: userId },
        //   { type: "PENDING_FRIEND_REQUEST", id: "LIST" },
        // ],
      }),
      updateUserProfile: builder.mutation({
        query: (payload) => ({
          url: `/user/api/v1/users/account/profile`,
          method: "POST",
          body: payload,
        }),
        invalidatesTags: [{ type: "GET_AUTH_USER" }],

        // invalidatesTags: (result, error, userId) => [
        //   { type: "USERS", id: userId },
        //   { type: "PENDING_FRIEND_REQUEST", id: "LIST" },
        // ],
      }),
    };
  },
});

export const {
  useGetUserInfoByIdQuery,
  useUpdateUserProfileMutation,
  useUploadPhotoMutation,
  useDeletePhotoMutation,
} = userApi;
