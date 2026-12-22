import { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { getTicketsFromServer } from "../../utils/api";
import { useTheme } from "../../context/ThemeContext";

type Ticket = {
  id: string;
  title: string;
  date: string;
  location: string;
  image?: string | null;
  category?: string;
  mood?: string;
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

export default function CalendarScreen() {
  const { theme, isDarkMode } = useTheme();
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const [selectedDate, setSelectedDate] = useState(
    formatDateKey(today),
  );

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadTickets();
    }, []),
  );

  const loadTickets = async () => {
    try {
      const data = await getTicketsFromServer();
      setTickets(data as Ticket[]);
    } catch (error) {
      console.error("Error loading calendar tickets:", error);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadTickets();
    setIsRefreshing(false);
  };

  const days = useMemo(() => {
    return generateCalendarDays(currentYear, currentMonth);
  }, [currentYear, currentMonth]);

  const selectedTickets = useMemo(() => {
    return tickets.filter(
      (ticket) => getTicketDateKey(ticket.date) === selectedDate,
    );
  }, [tickets, selectedDate]);

  const previousMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((year) => year - 1);
    } else {
      setCurrentMonth((month) => month - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((year) => year + 1);
    } else {
      setCurrentMonth((month) => month + 1);
    }
  };

  const goToToday = () => {
    const now = new Date();

    setCurrentMonth(now.getMonth());
    setCurrentYear(now.getFullYear());
    setSelectedDate(formatDateKey(now));
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* HEADER */}

      <View style={styles.header}>
        <View>
          <Text style={[styles.smallTitle, { color: theme.primary }]}>YOUR JOURNEY</Text>
          <Text style={[styles.title, { color: theme.text }]}>Memory Calendar</Text>
        </View>

        <Pressable style={[styles.todayButton, { backgroundColor: theme.card }]} onPress={goToToday}>
          <Ionicons name="today-outline" size={18} color={theme.primary} />
          <Text style={[styles.todayText, { color: theme.primary }]}>Today</Text>
        </Pressable>
      </View>

      <FlatList
        data={selectedTickets}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor="#6C63FF" />
        }
        ListHeaderComponent={
          <>
            {/* MONTH HEADER */}
            <View style={[styles.monthHeader, { backgroundColor: theme.card, shadowColor: theme.icon }]}>
              <Pressable style={[styles.monthButton, { backgroundColor: theme.primaryLight }]} onPress={previousMonth}>
                <Ionicons name="chevron-back" size={22} color={theme.text} />
              </Pressable>

              <View style={styles.monthCenter}>
                <Text style={[styles.monthText, { color: theme.text }]}>
                  {MONTHS[currentMonth]}
                </Text>
                <Text style={[styles.yearText, { color: theme.textMuted }]}>
                  {currentYear}
                </Text>
              </View>

              <Pressable style={[styles.monthButton, { backgroundColor: theme.primaryLight }]} onPress={nextMonth}>
                <Ionicons name="chevron-forward" size={22} color={theme.text} />
              </Pressable>
            </View>

            {/* WEEK DAYS */}
            <View style={styles.weekRow}>
              {WEEKDAYS.map((day) => (
                <Text key={day} style={[styles.weekDay, { color: theme.textMuted }]}>
                  {day}
                </Text>
              ))}
            </View>

            {/* CALENDAR */}
            <View style={[styles.calendar, { backgroundColor: theme.card, shadowColor: theme.icon }]}>
              {days.map((day, index) => {
                const dateKey = formatDateKey(day.date);

                const isCurrentMonth =
                  day.date.getMonth() === currentMonth;

                const isSelected =
                  dateKey === selectedDate;

                const isToday =
                  dateKey === formatDateKey(today);

                const hasMemory = tickets.some(
                  (ticket) =>
                    getTicketDateKey(ticket.date) === dateKey,
                );

                return (
                  <Pressable
                    key={`${dateKey}-${index}`}
                    style={styles.dayCell}
                    onPress={() => {
                      setSelectedDate(dateKey);
                    }}
                  >
                    <View
                      style={[
                        styles.dayCircle,
                        isSelected && { backgroundColor: theme.primary, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 4 },
                        isToday && !isSelected && { borderWidth: 2, borderColor: theme.primary, backgroundColor: theme.primaryLight },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          { color: theme.text },
                          !isCurrentMonth && { color: theme.border },
                          isSelected && { color: "#FFFFFF", fontWeight: "700" },
                        ]}
                      >
                        {day.date.getDate()}
                      </Text>
                    </View>

                    {hasMemory && (
                      <View
                        style={[
                          styles.memoryDot,
                          { backgroundColor: theme.primary },
                          isSelected && { backgroundColor: "#FFFFFF" },
                        ]}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* SELECTED DATE REVAMP */}
            <View style={[styles.selectedHeaderCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.selectedInfo}>
                <Ionicons name="calendar" size={24} color={theme.primary} />
                <View style={styles.selectedTextGroup}>
                  <Text style={[styles.selectedLabel, { color: theme.textMuted }]}>SELECTED DATE</Text>
                  <Text style={[styles.selectedDate, { color: theme.text }]}>{formatReadableDate(selectedDate)}</Text>
                </View>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.addButtonNew,
                  { backgroundColor: theme.primary },
                  pressed && { opacity: 0.8 }
                ]}
                onPress={() =>
                  router.push({
                    pathname: "/create-ticket",
                    params: { selectedDate },
                  })
                }
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.addButtonTextNew}>Add Memory</Text>
              </Pressable>
            </View>

            {/* MEMORY SECTION */}
            <Text style={[styles.memoryHeading, { color: theme.text }]}>
              {selectedTickets.length > 0
                ? "Memories from this day"
                : "No memories on this day"}
            </Text>
          </>
        }
        renderItem={({ item }) => (
          <Pressable style={[styles.memoryCard, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.icon }]} onPress={() => router.push(`/memory/${item.id}`)}>
            <View style={[styles.memoryIcon, { backgroundColor: theme.primaryLight }]}>
              <Ionicons name="ticket-outline" size={24} color={theme.primary} />
            </View>

            <View style={styles.memoryContent}>
              <Text style={[styles.memoryTitle, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color={theme.textMuted} />
                <Text style={[styles.locationText, { color: theme.textMuted }]} numberOfLines={1}>{item.location}</Text>
              </View>
              {item.category && (
                <View style={[styles.categoryBadge, { backgroundColor: theme.primaryLight }]}>
                  <Text style={[styles.categoryText, { color: theme.primary }]}>{item.category}</Text>
                </View>
              )}
            </View>

            <Ionicons name="chevron-forward" size={20} color={theme.border} />
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyMemory}>
            <View style={[styles.emptyIcon, { backgroundColor: theme.primaryLight }]}>
              <Ionicons name="calendar-outline" size={30} color={theme.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Nothing saved yet</Text>
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              Create a memory ticket for this day and it will appear here.
            </Text>
          </View>
        }
      />
    </View>
  );
}

/* =====================================================
   CALENDAR HELPERS
===================================================== */

function generateCalendarDays(
  year: number,
  month: number,
) {
  const firstDay = new Date(year, month, 1);
  const startDay = firstDay.getDay();

  const daysInMonth = new Date(
    year,
    month + 1,
    0,
  ).getDate();

  const previousMonthDays = new Date(
    year,
    month,
    0,
  ).getDate();

  const days = [];

  // Previous month dates
  for (let i = startDay - 1; i >= 0; i--) {
    days.push({
      date: new Date(
        year,
        month - 1,
        previousMonthDays - i,
      ),
    });
  }

  // Current month dates
  for (let day = 1; day <= daysInMonth; day++) {
    days.push({
      date: new Date(year, month, day),
    });
  }

  // Next month dates
  let nextDay = 1;

  while (days.length < 42) {
    days.push({
      date: new Date(
        year,
        month + 1,
        nextDay,
      ),
    });

    nextDay++;
  }

  return days;
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTicketDateKey(dateString: string) {
  if (!dateString) return "";

  const parsed = new Date(dateString);

  if (!isNaN(parsed.getTime())) {
    return formatDateKey(parsed);
  }

  // Handles dates such as "12 Aug 2026"
  const parts = dateString.split(" ");

  if (parts.length === 3) {
    const day = Number(parts[0]);

    const month = MONTHS.findIndex(
      (month) =>
        month.toLowerCase().startsWith(
          parts[1].toLowerCase(),
        ),
    );

    const year = Number(parts[2]);

    if (
      !isNaN(day) &&
      month >= 0 &&
      !isNaN(year)
    ) {
      return formatDateKey(
        new Date(year, month, day),
      );
    }
  }

  return "";
}

function formatReadableDate(dateKey: string) {
  const date = new Date(`${dateKey}T00:00:00`);

  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/* =====================================================
   STYLES
===================================================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FC",
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  smallTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#8D70FF",
    letterSpacing: 1.5,
  },

  title: {
    marginTop: 4,
    fontSize: 27,
    fontWeight: "700",
    color: "#222222",
  },

  todayButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
  },

  todayText: {
    color: "#6C63FF",
    fontSize: 13,
    fontWeight: "600",
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },

  monthHeader: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  monthButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F4F2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  monthCenter: {
    alignItems: "center",
  },

  monthText: {
    fontSize: 19,
    fontWeight: "700",
    color: "#222222",
  },

  yearText: {
    marginTop: 2,
    fontSize: 12,
    color: "#999999",
  },

  weekRow: {
    flexDirection: "row",
    marginTop: 18,
    marginBottom: 8,
  },

  weekDay: {
    width: `${100 / 7}%`,
    textAlign: "center",
    fontSize: 10,
    fontWeight: "700",
    color: "#999999",
  },

  calendar: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingVertical: 18,
    paddingHorizontal: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 3,
    marginBottom: 10,
  },

  dayCell: {
    width: `${100 / 7}%`,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
  },

  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },

  selectedDay: {
    backgroundColor: "#6C63FF",
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },

  todayCircle: {
    borderWidth: 2,
    borderColor: "#6C63FF",
    backgroundColor: "#F4F2FF",
  },

  dayText: {
    fontSize: 14,
  },

  memoryDot: {
    position: "absolute",
    bottom: 2,
    width: 5,
    height: 5,
    borderRadius: 3,
  },

  selectedHeaderCard: {
    marginTop: 25,
    borderRadius: 20,
    padding: 16,
    flexDirection: "column",
    gap: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },

  selectedInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  selectedTextGroup: {
    flex: 1,
  },

  selectedLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },

  selectedDate: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: "700",
  },

  addButtonNew: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },

  addButtonTextNew: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  memoryHeading: {
    marginTop: 24,
    marginBottom: 12,
    fontSize: 16,
    fontWeight: "700",
    color: "#333333",
  },

  memoryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#F4F4F4",
  },

  memoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#F4F2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  memoryContent: {
    flex: 1,
    marginLeft: 12,
  },

  memoryTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222222",
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },

  locationText: {
    marginLeft: 4,
    fontSize: 12,
    color: "#999999",
  },

  categoryBadge: {
    alignSelf: "flex-start",
    marginTop: 7,
    backgroundColor: "#F0EDFF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },

  categoryText: {
    fontSize: 10,
    color: "#6C63FF",
    fontWeight: "600",
  },

  emptyMemory: {
    alignItems: "center",
    paddingVertical: 35,
    paddingHorizontal: 30,
  },

  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#F0EDFF",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    marginTop: 14,
    fontSize: 17,
    fontWeight: "700",
    color: "#333333",
  },

  emptyText: {
    marginTop: 7,
    textAlign: "center",
    fontSize: 13,
    lineHeight: 20,
    color: "#999999",
  },
});