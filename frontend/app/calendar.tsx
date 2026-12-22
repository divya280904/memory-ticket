import { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import { getTickets } from "@/utils/storage";
import { Memory } from "@/types/memory";

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

export default function CalendarScreen() {
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );

  const [selectedDate, setSelectedDate] = useState(
    formatDateKey(today),
  );

  const [memories, setMemories] = useState<Memory[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadMemories();
    }, []),
  );

  const loadMemories = async () => {
    const tickets = await getTickets();
    setMemories(tickets);
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthName = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const days = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarDays: (number | null)[] = [];

    for (let i = 0; i < firstDay; i++) {
      calendarDays.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      calendarDays.push(day);
    }

    return calendarDays;
  }, [year, month]);

  const previousMonth = () => {
    setCurrentMonth(
      new Date(year, month - 1, 1),
    );
  };

  const nextMonth = () => {
    setCurrentMonth(
      new Date(year, month + 1, 1),
    );
  };

  const selectedMemories = memories.filter(
    (memory) =>
      normalizeMemoryDate(memory.date) === selectedDate,
  );

  const hasMemoryOnDate = (day: number) => {
    const dateKey = formatDateKey(
      new Date(year, month, day),
    );

    return memories.some(
      (memory) =>
        normalizeMemoryDate(memory.date) === dateKey,
    );
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}

      <View style={styles.header}>
        <View>
          <Text style={styles.smallTitle}>
            YOUR MEMORIES
          </Text>

          <Text style={styles.title}>
            Calendar
          </Text>
        </View>

        <Pressable
          style={styles.todayButton}
          onPress={() => {
            const now = new Date();

            setCurrentMonth(
              new Date(
                now.getFullYear(),
                now.getMonth(),
                1,
              ),
            );

            setSelectedDate(
              formatDateKey(now),
            );
          }}
        >
          <Text style={styles.todayText}>
            Today
          </Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* MONTH HEADER */}

        <View style={styles.monthHeader}>
          <Pressable
            style={styles.monthButton}
            onPress={previousMonth}
          >
            <Ionicons
              name="chevron-back"
              size={21}
              color="#222222"
            />
          </Pressable>

          <Text style={styles.monthTitle}>
            {monthName}
          </Text>

          <Pressable
            style={styles.monthButton}
            onPress={nextMonth}
          >
            <Ionicons
              name="chevron-forward"
              size={21}
              color="#222222"
            />
          </Pressable>
        </View>

        {/* CALENDAR */}

        <View style={styles.calendarCard}>
          {/* WEEKDAYS */}

          <View style={styles.weekRow}>
            {WEEKDAYS.map((day) => (
              <View
                key={day}
                style={styles.weekDay}
              >
                <Text style={styles.weekDayText}>
                  {day}
                </Text>
              </View>
            ))}
          </View>

          {/* DATES */}

          <View style={styles.daysGrid}>
            {days.map((day, index) => {
              if (day === null) {
                return (
                  <View
                    key={`empty-${index}`}
                    style={styles.dayCell}
                  />
                );
              }

              const dateKey = formatDateKey(
                new Date(year, month, day),
              );

              const selected =
                dateKey === selectedDate;

              const todayKey =
                formatDateKey(today);

              const isToday =
                dateKey === todayKey;

              const hasMemory =
                hasMemoryOnDate(day);

              return (
                <Pressable
                  key={day}
                  style={styles.dayCell}
                  onPress={() =>
                    setSelectedDate(dateKey)
                  }
                >
                  <View
                    style={[
                      styles.dayCircle,
                      selected &&
                        styles.selectedDay,
                      isToday &&
                        !selected &&
                        styles.todayCircle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        selected &&
                          styles.selectedDayText,
                        isToday &&
                          !selected &&
                          styles.todayTextNumber,
                      ]}
                    >
                      {day}
                    </Text>
                  </View>

                  {hasMemory && (
                    <View
                      style={[
                        styles.memoryDot,
                        selected &&
                          styles.selectedMemoryDot,
                      ]}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* SELECTED DATE */}

        <View style={styles.selectedHeader}>
          <View>
            <Text style={styles.selectedLabel}>
              MEMORIES
            </Text>

            <Text style={styles.selectedTitle}>
              {formatReadableDate(selectedDate)}
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {selectedMemories.length}
            </Text>
          </View>
        </View>

        {/* MEMORY LIST */}

        {selectedMemories.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="calendar-outline"
                size={28}
                color="#8D70FF"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No memory on this day
            </Text>

            <Text style={styles.emptyText}>
              Create a memory ticket for this
              special day.
            </Text>

            <Pressable
              style={styles.createButton}
              onPress={() =>
                router.push("/create-ticket")
              }
            >
              <Ionicons
                name="add"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.createButtonText}>
                Create Memory
              </Text>
            </Pressable>
          </View>
        ) : (
          selectedMemories.map((memory) => (
            <Pressable
              key={memory.id}
              style={styles.memoryCard}
              onPress={() =>
                router.push(
                  `/memory/${memory.id}`,
                )
              }
            >
              <View style={styles.memoryIcon}>
                <Ionicons
                  name="ticket-outline"
                  size={23}
                  color="#8D70FF"
                />
              </View>

              <View style={styles.memoryContent}>
                <Text
                  style={styles.memoryTitle}
                  numberOfLines={1}
                >
                  {memory.title}
                </Text>

                <Text
                  style={styles.memoryLocation}
                  numberOfLines={1}
                >
                  {memory.location}
                </Text>

                <View style={styles.memoryMeta}>
                  <Text style={styles.category}>
                    {memory.category}
                  </Text>

                  <Text style={styles.mood}>
                    {memory.mood}
                  </Text>
                </View>
              </View>

              <Ionicons
                name="chevron-forward"
                size={20}
                color="#AAAAAA"
              />
            </Pressable>
          ))
        )}
      </ScrollView>

      {/* ADD BUTTON */}

      <Pressable
        style={styles.addButton}
        onPress={() =>
          router.push("/create-ticket")
        }
      >
        <Ionicons
          name="add"
          size={30}
          color="#FFFFFF"
        />
      </Pressable>
    </View>
  );
}

/* =========================
   DATE HELPERS
========================= */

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

function normalizeMemoryDate(
  dateString: string,
) {
  if (!dateString) {
    return "";
  }

  const parsed = new Date(dateString);

  if (!isNaN(parsed.getTime())) {
    return formatDateKey(parsed);
  }

  return dateString;
}

function formatReadableDate(
  dateKey: string,
) {
  const date = new Date(`${dateKey}T00:00:00`);

  return date.toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    },
  );
}

/* =========================
   STYLES
========================= */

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
    alignItems: "flex-end",
  },

  smallTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#8D70FF",
    marginBottom: 5,
  },

  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#222222",
  },

  todayButton: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
  },

  todayText: {
    color: "#6C63FF",
    fontWeight: "600",
    fontSize: 13,
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },

  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  monthButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  monthTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#222222",
  },

  calendarCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 15,
    marginBottom: 25,
  },

  weekRow: {
    flexDirection: "row",
    marginBottom: 8,
  },

  weekDay: {
    flex: 1,
    alignItems: "center",
  },

  weekDayText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#A1A1AA",
  },

  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  dayCell: {
    width: "14.2857%",
    height: 52,
    justifyContent: "center",
    alignItems: "center",
  },

  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },

  selectedDay: {
    backgroundColor: "#6C63FF",
  },

  todayCircle: {
    borderWidth: 1.5,
    borderColor: "#6C63FF",
  },

  dayText: {
    fontSize: 14,
    color: "#333333",
    fontWeight: "500",
  },

  selectedDayText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  todayTextNumber: {
    color: "#6C63FF",
    fontWeight: "700",
  },

  memoryDot: {
    position: "absolute",
    bottom: 1,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#8D70FF",
  },

  selectedMemoryDot: {
    backgroundColor: "#6C63FF",
  },

  selectedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },

  selectedLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
    color: "#999999",
  },

  selectedTitle: {
    marginTop: 4,
    fontSize: 19,
    fontWeight: "700",
    color: "#222222",
  },

  countBadge: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: 8,
    borderRadius: 17,
    backgroundColor: "#E9E7FF",
    justifyContent: "center",
    alignItems: "center",
  },

  countText: {
    color: "#6C63FF",
    fontWeight: "700",
  },

  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 25,
    alignItems: "center",
  },

  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#F0EEFF",
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    marginTop: 14,
    fontSize: 17,
    fontWeight: "700",
    color: "#333333",
  },

  emptyText: {
    marginTop: 7,
    fontSize: 13,
    color: "#888888",
    textAlign: "center",
  },

  createButton: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#6C63FF",
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 20,
  },

  createButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  memoryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 15,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },

  memoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#F0EEFF",
    justifyContent: "center",
    alignItems: "center",
  },

  memoryContent: {
    flex: 1,
    marginLeft: 13,
  },

  memoryTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222222",
  },

  memoryLocation: {
    marginTop: 4,
    fontSize: 12,
    color: "#777777",
  },

  memoryMeta: {
    flexDirection: "row",
    gap: 7,
    marginTop: 7,
  },

  category: {
    fontSize: 10,
    color: "#6C63FF",
    fontWeight: "600",
  },

  mood: {
    fontSize: 10,
    color: "#999999",
  },

  addButton: {
    position: "absolute",
    right: 22,
    bottom: 85,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },
});