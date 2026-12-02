import { createEntityAdapter } from "@reduxjs/toolkit";
import { rootApi } from "./rootApi";

const postsAdapter = createEntityAdapter({
  selectId: (post) => post.id,
  sortComparer: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
});

const initialState = postsAdapter.getInitialState();
export const postApi = rootApi.injectEndpoints({
  endpoints: (builder) => {
    return {
      createPost: builder.mutation({
        query: (formData) => {
          return {
            url: "/post/api/v1/posts",
            method: "POST",
            body: formData,
          };
        },
        onQueryStarted: async (
          args,
          { dispatch, queryFulfilled, getState },
        ) => {
          const state = getState();
          const tempId = crypto.randomUUID();
          const userProfilePostsArgs = rootApi.util.selectCachedArgsForQuery(
            state,
            "getPostsByAuthorId",
          );
          const newPost = {
            id: tempId,
            authorInfo: {
              authorId: state.auth.userInfo?.data?.id,
              firstname: state.auth.userInfo?.data?.firstName || "string",
              lastname: state.auth.userInfo?.data?.lastName || "string",
              avatar: state.auth.userInfo?.data?.avatar || "string",
            },
            groupId: null,
            content: args.get("content") || "string",
            media: args.get("media") ? [args.get("media")] : [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: state.auth.userInfo?.data?.id || 0,
            updatedBy: state.auth.userInfo?.data?.id || 0,
          };
          const patchResults = [];
          const cachingPairs = [
            ...userProfilePostsArgs.map((arg) => [
              "getPostsByAuthorId",
              { authorId: arg.authorId },
            ]),
            ["getPosts", "allPosts"],
          ];
          cachingPairs.forEach(([endpoint, key]) => {
            const patchResult = dispatch(
              rootApi.util.updateQueryData(endpoint, key, (draft) => {
                postsAdapter.addOne(draft, newPost);
              }),
            );
            patchResults.push(patchResult);
          });

          try {
            const { data } = await queryFulfilled;
            cachingPairs.forEach(([endpoint, key]) => {
              dispatch(
                rootApi.util.updateQueryData(endpoint, key, (draft) => {
                  postsAdapter.removeOne(draft, tempId);
                  postsAdapter.addOne(draft, data);
                }),
              );
            });
          } catch (err) {
            patchResults.forEach((patchResult) => patchResult.undo());
          }
        },
        transformResponse: (response) => response?.data ?? response,
        // invalidatesTags: ["POSTS"],
      }),
      getPosts: builder.query({
        query: ({ page = 1, size = 10 } = {}) => ({
          url: "/post/api/v1/posts",
          params: { page, size },
        }),

        keepUnusedDataFor: 0,

        transformResponse: (response) => {
          const posts = response?.data?.postList ?? [];

          const state = postsAdapter.upsertMany(
            postsAdapter.getInitialState(),
            posts,
          );

          return {
            ...state,
            hasMore: posts.length === 10,
          };
        },

        serializeQueryArgs: () => "allPosts",

        merge: (currentCache, newItems) => {
          postsAdapter.upsertMany(
            currentCache,
            newItems.ids.map((id) => newItems.entities[id]),
          );

          currentCache.hasMore = newItems.hasMore;
        },

        forceRefetch({ currentArg, previousArg }) {
          return currentArg?.page !== previousArg?.page;
        },

        providesTags: ["POSTS"],
      }),
      getPostsByAuthorId: builder.query({
        query: ({ authorId, page = 1, size = 10 } = {}) => ({
          url: `/post/api/v1/posts/user/${authorId}`,
          params: { page, size },
        }),

        keepUnusedDataFor: 0,

        transformResponse: (response) => {
          const posts = response?.data?.postList ?? [];

          const state = postsAdapter.upsertMany(
            postsAdapter.getInitialState(),
            posts,
          );

          return {
            ...state,
            hasMore: posts.length === 10,
            meta: {
              totalPosts: response?.data?.totalElements ?? 0,
              page: response?.data?.pageNumber ?? 1,
              size: response?.data?.pageSize ?? 10,
            },
          };
        },

        serializeQueryArgs: ({ queryArgs }) => ({
          userId: queryArgs.authorId,
        }),

        merge: (currentCache, newItems) => {
          postsAdapter.upsertMany(
            currentCache,
            newItems.ids.map((id) => newItems.entities[id]),
          );

          currentCache.hasMore = newItems.hasMore;
        },

        forceRefetch({ currentArg, previousArg }) {
          return currentArg?.page !== previousArg?.page;
        },

        providesTags: (result) => {
          const requests = result?.data?.postList ?? [];

          return [
            ...requests.map(({ id }) => ({
              type: "GET_POSTS_BY_AUTHOR_ID",
              id,
            })),
            {
              type: "GET_POSTS_BY_AUTHOR_ID",
              id: "LIST",
            },
          ];
        },
      }),
      likePost: builder.mutation({
        query: (postId) => {
          return {
            url: `/post/api/v1/posts/like/${postId}`,
            method: "POST",
          };
        },
        onQueryStarted: async (
          args,
          { dispatch, queryFulfilled, getState },
        ) => {
          const state = getState();
          const tempId = crypto.randomUUID();

          const userProfilePostsArgs = rootApi.util.selectCachedArgsForQuery(
            state,
            "getPostsByAuthorId",
          );

          const patchResults = [];
          const cachingPairs = [
            ...userProfilePostsArgs.map((arg) => [
              "getPostsByAuthorId",
              { authorId: arg.authorId },
            ]),
            ["getPosts", "allPosts"],
          ];
          cachingPairs.forEach(([endpoint, key]) => {
            const patchResult = dispatch(
              rootApi.util.updateQueryData(endpoint, key, (draft) => {
                const currentPost = draft.entities[args];
                if (currentPost) {
                  currentPost.likes.push({
                    id: tempId,
                    authorInfo: {
                      authorId: state.auth.userInfo?.data?.id,
                      firstname:
                        state.auth.userInfo?.data?.firstName || "string",
                      lastname: state.auth.userInfo?.data?.lastName || "string",
                    },
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  });
                }
              }),
            );
            patchResults.push(patchResult);
          });

          try {
            const { data } = await queryFulfilled;
            cachingPairs.forEach(([endpoint, key]) => {
              dispatch(
                rootApi.util.updateQueryData(endpoint, key, (draft) => {
                  const currentPost = draft.entities[args];
                  if (currentPost) {
                    currentPost.likes = currentPost.likes.map((like) => {
                      if (like.id === tempId) {
                        return {
                          id: data?.data?.id,
                          authorInfo: {
                            authorId: state.auth.userInfo?.data?.id,
                            firstname: data?.data?.authorInfo?.firstname,
                            lastname: data?.data?.authorInfo?.lastname,
                          },
                          createdAt: data?.data?.createdAt,
                          updatedAt: data?.data?.updatedAt,
                        };
                      }
                      return like;
                    });
                  }
                }),
              );
            });
          } catch (err) {
            patchResults.forEach((patchResult) => patchResult.undo());
          }
        },
      }),
      unlikePost: builder.mutation({
        query: (postId) => ({
          url: `/post/api/v1/posts/unlike/${postId}`,
          method: "POST",
        }),

        onQueryStarted: async (
          postId,
          { dispatch, queryFulfilled, getState },
        ) => {
          const state = getState();

          const userId = state.auth.userInfo?.data?.id;

          const userProfilePostsArgs = rootApi.util.selectCachedArgsForQuery(
            state,
            "getPostsByAuthorId",
          );

          const cachingPairs = [
            ...userProfilePostsArgs.map((arg) => [
              "getPostsByAuthorId",
              {
                authorId: arg.authorId,
              },
            ]),
            ["getPosts", "allPosts"],
          ];

          const patchResults = [];

          cachingPairs.forEach(([endpoint, key]) => {
            const patchResult = dispatch(
              rootApi.util.updateQueryData(endpoint, key, (draft) => {
                const currentPost = draft.entities[postId];

                if (currentPost) {
                  currentPost.likes = currentPost.likes.filter(
                    (like) => like.authorInfo?.authorId !== userId,
                  );
                }
              }),
            );

            patchResults.push(patchResult);
          });

          try {
            await queryFulfilled;
          } catch {
            patchResults.forEach((patchResult) => {
              patchResult.undo();
            });
          }
        },
      }),
      createComment: builder.mutation({
        query: ({ postId, comment }) => {
          return {
            url: `/post/api/v1/posts/comment`,
            method: "POST",
            body: { postId, content: comment },
          };
        },
        onQueryStarted: async (
          params,
          { dispatch, queryFulfilled, getState },
        ) => {
          const tempId = crypto.randomUUID();
          const store = getState();
          const optimisticComment = {
            id: tempId,
            comment: params.comment,
            authorInfo: {
              authorId: store.auth.userInfo?.data?.id,
              firstname: store.auth.userInfo?.data?.firstName || "string",
              lastname: store.auth.userInfo?.data?.lastName || "string",
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          const userProfilePostsArgs = rootApi.util.selectCachedArgsForQuery(
            store,
            "getPostsByAuthorId",
          );
          const patchResults = [];
          const cachingPairs = [
            ...userProfilePostsArgs.map((arg) => [
              "getPostsByAuthorId",
              { authorId: arg.authorId },
            ]),
            ["getPosts", "allPosts"],
          ];
          cachingPairs.forEach(([endpoint, key]) => {
            const pathResult = dispatch(
              rootApi.util.updateQueryData(endpoint, key, (draft) => {
                const currentPost = draft.entities[params.postId];
                if (currentPost) {
                  currentPost.comments.push(optimisticComment);
                }
              }),
            );
            patchResults.push(pathResult);
          });

          try {
            const { data } = await queryFulfilled;
            cachingPairs.forEach(([endpoint, key]) => {
              dispatch(
                rootApi.util.updateQueryData(endpoint, key, (draft) => {
                  const currentPost = draft.entities[params.postId];
                  if (currentPost) {
                    const commentIndex = currentPost.comments.findIndex(
                      (comment) => comment.id === tempId,
                    );
                    if (commentIndex !== -1) {
                      currentPost.comments[commentIndex] = data?.data;
                    }
                  }
                }),
              );
            });
          } catch (err) {
            console.error("Error creating comment:", err);
            patchResults.forEach((pathResult) => {
              pathResult.undo();
            });
          }
        },
      }),
    };
  },
});

export const {
  useCreatePostMutation,
  useGetPostsQuery,
  useLikePostMutation,
  useUnlikePostMutation,
  useCreateCommentMutation,
  useGetPostsByAuthorIdQuery,
} = postApi;
