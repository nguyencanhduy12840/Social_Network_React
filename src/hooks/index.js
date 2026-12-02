import { useTheme } from "@emotion/react";
import { useMediaQuery } from "@mui/material";
import { logOut as logOutAction } from "@redux/slices/authSlice";
import {
  useGetPostsByAuthorIdQuery,
  useGetPostsQuery,
} from "@services/postApi";

import { throttle } from "lodash";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

export const useLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logOut = () => {
    dispatch(logOutAction());
    navigate("/login", { replace: true });
  };

  return { logOut };
};

export const useUserInfo = () => {
  return useSelector((state) => state.auth.userInfo);
};

export const useDetectLayout = () => {
  const theme = useTheme();
  const isMediumLayout = useMediaQuery(theme.breakpoints.down("md"));
  return { isMediumLayout };
};

export const useLazyLoadPosts = ({ userId }) => {
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data: userProfileData, isFetching: userProfileFetching } =
    useGetPostsByAuthorIdQuery(
      {
        authorId: userId,
        page,
        size: limit,
      },
      { skip: !userId },
    );
  const { data: homeData, isFetching: homeIsFetching } = useGetPostsQuery(
    {
      page,
      size: limit,
    },
    { skip: !!userId },
  );

  const data = userId ? userProfileData : homeData;
  const isFetching = userId ? userProfileFetching : homeIsFetching;
  const posts = data?.ids?.map((id) => data.entities[id]) ?? [];

  const hasMore = data?.hasMore ?? true;

  const loadMore = useCallback(() => {
    if (isFetching || !hasMore) {
      return;
    }

    setPage((prevPage) => prevPage + 1);
  }, [isFetching, hasMore]);

  useInfiniteScroll({
    hasMore,
    loadMore,
    isFetching,
  });

  return {
    isFetching,
    posts,
  };
};

export const useInfiniteScroll = ({
  hasMore,
  loadMore,
  isFetching,
  threshold = 50,
  throttleMs = 500,
}) => {
  const handleScroll = useMemo(() => {
    return throttle(() => {
      if (!hasMore || isFetching) {
        return;
      }

      const scrollTop = document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;

      const isNearBottom = clientHeight + scrollTop + threshold >= scrollHeight;

      if (isNearBottom) {
        loadMore();
      }
    }, throttleMs);
  }, [hasMore, isFetching, loadMore, threshold, throttleMs]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      handleScroll.cancel();
    };
  }, [handleScroll]);
};

// export const useNotifications = () => {
//     const [createNotification] = useCreateNotificationMutation();
//     function
// }
