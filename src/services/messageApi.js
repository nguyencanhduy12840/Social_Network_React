import { rootApi } from "./rootApi";

export const messageApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getConversation: builder.query({
      query: () => "/chat/api/v1/chat/conversation",
      transformResponse: (response) => {
        const conversations =
          response?.data?.conversations ??
          response?.data ??
          response?.conversations ??
          response;
        return Array.isArray(conversations) ? conversations : [];
      },
      providesTags: ["CONVERSATIONS"],
    }),
    getMessages: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: "/chat/api/v1/chat/messages",
        params: { userId, page, limit },
      }),
      transformResponse: (response) => {
        const result = response?.data ?? response;
        return {
          ...result,
          messages: Array.isArray(result?.messages)
            ? result.messages
            : Array.isArray(result?.message)
              ? result.message
              : [],
        };
      },
      keepUnusedDataFor: 0,
      serializeQueryArgs: ({ queryArgs }) => ({
        userId: queryArgs.userId,
      }),
      merge: (currentCache, newItems, { arg }) => {
        const currentPage = Number(
          currentCache.pageNumber ??
            currentCache.pagination?.pageNumber ??
            arg.page,
        );
        const incomingPage = Number(arg.page);
        const incomingTotalPages = Number(
          newItems.totalPages ?? newItems.pagination?.totalPages ?? 1,
        );
        let messages;

        if (
          currentPage === 1 &&
          incomingPage > 1 &&
          incomingPage === incomingTotalPages
        ) {
          messages = newItems.messages;
        } else if (incomingPage < currentPage) {
          messages = [...newItems.messages, ...currentCache.messages];
        } else if (incomingPage > currentPage) {
          messages = [...currentCache.messages, ...newItems.messages];
        } else {
          const incomingMessagesById = new Map(
            newItems.messages
              .filter((message) => message.id != null)
              .map((message) => [String(message.id), message]),
          );
          messages = currentCache.messages.map(
            (message) =>
              incomingMessagesById.get(String(message.id)) ?? message,
          );
          const currentMessageIds = new Set(
            messages
              .filter((message) => message.id != null)
              .map((message) => String(message.id)),
          );
          messages.push(
            ...newItems.messages.filter(
              (message) =>
                message.id == null ||
                !currentMessageIds.has(String(message.id)),
            ),
          );
        }

        const messageIds = new Set();
        const uniqueMessages = messages.filter((message) => {
          if (message.id == null) {
            return true;
          }

          const messageId = String(message.id);
          if (messageIds.has(messageId)) {
            return false;
          }

          messageIds.add(messageId);
          return true;
        });

        Object.assign(currentCache, newItems);
        currentCache.messages = uniqueMessages;
      },
      forceRefetch({ currentArg, previousArg }) {
        return currentArg?.page !== previousArg?.page;
      },
      providesTags: (result, error, { userId }) => {
        return [{ type: "MESSAGES", id: userId }];
      },
    }),
    sendMessage: builder.mutation({
      query: ({ receiverId, message }) => ({
        url: "/chat/api/v1/chat",
        method: "POST",
        body: {
          receiverId,
          message,
        },
      }),
      transformResponse: (response) => response?.data ?? response,
      invalidatesTags: (result, error, { receiverId }) =>
        error
          ? []
          : ["CONVERSATIONS", { type: "MESSAGES", id: receiverId }],
      // invalidatesTags: (result, error, { receiver }) => [
      //   "CONVERSATIONS",
      //   { type: "MESSAGES", id: receiver },
      // ],
      async onQueryStarted(
        { message, receiverId },
        { dispatch, queryFulfilled, getState },
      ) {
        const {
          auth: { userInfo },
        } = getState();
        const currentUser = userInfo?.data;
        const tempId = crypto.randomUUID();
        const now = new Date().toISOString();
        const optimisticMessage = {
          seen: false,
          id: tempId,
          message: message,
          sender: currentUser,
          receiver: {
            id: receiverId,
          },
          createdAt: now,
          updatedAt: now,
        };
        const messagesUpdatePatch = dispatch(
          messageApi.util.updateQueryData(
            "getMessages",
            { userId: receiverId },
            (draft) => {
              if (draft.messages) {
                draft.messages.push(optimisticMessage);
              }
            },
          ),
        );
        const conversationsUpdatePatch = dispatch(
          messageApi.util.updateQueryData(
            "getConversation",
            undefined,
            (draft) => {
              const currentConversationIndex = draft.findIndex(
                (conversation) =>
                  String(conversation.sender?.id) === String(receiverId) ||
                  String(conversation.receiver?.id) === String(receiverId),
              );
              const existingConversation =
                currentConversationIndex === -1
                  ? undefined
                  : draft[currentConversationIndex];
              const receiverInfo =
                existingConversation?.sender?.id === receiverId
                  ? existingConversation.sender
                  : existingConversation?.receiver;

              if (currentConversationIndex !== -1) {
                draft.splice(currentConversationIndex, 1);
              }
              draft.unshift({
                ...optimisticMessage,
                receiver: receiverInfo ?? { id: receiverId },
              });
            },
          ),
        );
        try {
          await queryFulfilled;
        } catch (error) {
          messagesUpdatePatch.undo();
          conversationsUpdatePatch.undo();
          console.error("Error sending message:", error);
        }
      },
    }),
    markConversationAsSeen: builder.mutation({
      query: ({ sender }) => ({
        url: "/chat/api/v1/chat/messages/update-seen",
        method: "PUT",
        body: { sender },
      }),
      invalidatesTags: ["CONVERSATIONS"],
    }),
  }),
});

export const {
  useGetConversationQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useMarkConversationAsSeenMutation,
} = messageApi;
