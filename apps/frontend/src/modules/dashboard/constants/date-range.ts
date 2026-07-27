import { endOfWeek, format, startOfWeek } from "date-fns";
import type { DashboardDateRange } from "../types";

const DATE_FORMAT = "yyyy-MM-dd";

export function getCurrentWeekRange(): DashboardDateRange {
  const now = new Date();
  return {
    from: format(startOfWeek(now, { weekStartsOn: 1 }), DATE_FORMAT),
    to: format(endOfWeek(now, { weekStartsOn: 1 }), DATE_FORMAT),
  };
}
