import relativeTime from "dayjs/plugin/relativeTime";
import dayjs from "dayjs";

dayjs.extend(relativeTime);
const TimeAgo = ({ date, className }) => {
  const now = dayjs();
  const targetDate = dayjs(date);

  const diffDays = now.diff(targetDate, "day");

  const timeAgo = targetDate.fromNow();
  const extractTime = targetDate.format("D MMM, YYYY h:mm A");
  if (diffDays > 7) {
    return (
      <span className={className} title={extractTime}>
        {extractTime}
      </span>
    );
  }
  return (
    <span className={className} title={extractTime}>
      {timeAgo}
    </span>
  );
};

export default TimeAgo;
