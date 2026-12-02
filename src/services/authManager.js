let refreshAccessTokenFn = null;

export const setRefreshAccessToken = (fn) => {
  refreshAccessTokenFn = fn;
};

export const refreshAccessToken = async () => {
  if (!refreshAccessTokenFn) {
    throw new Error("refreshAccessToken is not initialized");
  }

  await refreshAccessTokenFn();
};
