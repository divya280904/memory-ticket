import { useEffect, useState } from "react";
import { getTicketFromServer } from "@/utils/api";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme } from "../context/ThemeContext";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

const moods = [
  { emoji: "😍", name: "Loved" },
  { emoji: "😊", name: "Happy" },
  { emoji: "🥹", name: "Emotional" },
  { emoji: "😂", name: "Funny" },
  { emoji: "❤️", name: "Special" },
  { emoji: "✨", name: "Amazing" },
];

const categories = [
  "Travel",
  "Birthday",
  "Family",
  "Friends",
  "College",
  "Concert",
  "Date",
  "Food",
  "Other",
];

export default function TicketDetailsScreen() {
  const { photos, editId, selectedDate: calendarDate } = useLocalSearchParams<{
    photos: string;
    editId?: string;
    selectedDate?: string;
  }>();

  const { theme } = useTheme();

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [story, setStory] = useState("");
  const [category, setCategory] = useState("Travel");
  const [mood, setMood] = useState("Happy");

  // Date & Time
  const [selectedDate, setSelectedDate] =
    useState<Date | null>(
      calendarDate
        ? new Date(`${calendarDate}T00:00:00`)
        : null,
    );

  const [selectedTime, setSelectedTime] = useState<Date | null>(null);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    if (editId) {
      loadTicketForEdit();
    }
  }, [editId]);

  const parseSavedDate = (dateString: string) => {
    const parts = dateString.split(" ");

    if (parts.length !== 3) {
      return null;
    }

    const day = Number(parts[0]);

    const monthMap: Record<string, number> = {
      Jan: 0,
      Feb: 1,
      Mar: 2,
      Apr: 3,
      May: 4,
      Jun: 5,
      Jul: 6,
      Aug: 7,
      Sep: 8,
      Oct: 9,
      Nov: 10,
      Dec: 11,
    };

    const month = monthMap[parts[1]];
    const year = Number(parts[2]);

    if (Number.isNaN(day) || month === undefined || Number.isNaN(year)) {
      return null;
    }

    return new Date(year, month, day);
  };

  const parseSavedTime = (timeString: string) => {
    const match = timeString.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

    if (!match) {
      return null;
    }

    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const period = match[3].toUpperCase();

    if (period === "PM" && hour !== 12) {
      hour += 12;
    }

    if (period === "AM" && hour === 12) {
      hour = 0;
    }

    const date = new Date();

    date.setHours(hour);
    date.setMinutes(minute);
    date.setSeconds(0);
    date.setMilliseconds(0);

    return date;
  };

  const loadTicketForEdit = async () => {
    try {
      if (editId) {
        const ticket = await getTicketFromServer(editId);

        if (!ticket) {
          return;
        }

        console.log("Loading ticket for edit:", ticket);

        // Basic details
        setTitle(ticket.title || "");
        setLocation(ticket.location || "");
        setStory(ticket.story || "");
        setCategory(ticket.category || "Travel");
        setMood(ticket.mood || "Happy");

        // Date
        if (ticket.date) {
          const parsedDate = parseSavedDate(ticket.date);

          if (parsedDate) {
            setSelectedDate(parsedDate);
          }
        }

        // Time
        if (ticket.time) {
          const parsedTime = parseSavedTime(ticket.time);

          if (parsedTime) {
            setSelectedTime(parsedTime);
          }
        }
      }
    } catch (error) {
      console.error("Error loading ticket for edit:", error);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    setShowDatePicker(false);

    if (event.type === "set" && date) {
      setSelectedDate(date);
    }
  };

  const handleTimeChange = (event: DateTimePickerEvent, date?: Date) => {
    setShowTimePicker(false);

    if (event.type === "set" && date) {
      setSelectedTime(date);
    }
  };

  const handleContinue = () => {
    if (!title.trim()) {
      alert("Please enter a title for your memory.");
      return;
    }

    if (!location.trim()) {
      alert("Please enter the location.");
      return;
    }

    if (!selectedDate) {
      alert("Please select a date.");
      return;
    }

    const formattedDate = formatDate(selectedDate);

    const formattedTime = selectedTime ? formatTime(selectedTime) : "";

    router.push({
      pathname: "/ticket-template",
      params: {
        photos,
        title,
        location,
        date: formattedDate,
        time: formattedTime,
        story,
        category,
        mood,

        ...(editId
          ? {
            editId,
          }
          : {}),
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* HEADER */}

      <View style={styles.header}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.icon} />
        </Pressable>

        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {editId ? "Edit Ticket" : "Ticket Details"}
        </Text>

        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {/* PROGRESS */}

        <View style={styles.progress}>
          <View style={styles.progressStep}>
            <Ionicons name="checkmark" size={15} color="#FFFFFF" />
          </View>

          <View style={styles.progressLineActive} />

          <View style={styles.progressStepActive}>
            <Text style={styles.progressNumber}>2</Text>
          </View>

          <View style={[styles.progressLine, { backgroundColor: theme.border }]} />

          <View style={[styles.progressStepInactive, { backgroundColor: theme.border }]}>
            <Text style={styles.progressInactiveText}>3</Text>
          </View>
        </View>

        <Text style={[styles.stepText, { color: theme.textMuted }]}>Step 2 of 3</Text>

        {/* TITLE */}

        <Text style={[styles.title, { color: theme.text }]}>
          {editId ? "Update your memory" : "Tell us about this memory"}
        </Text>

        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Add a few details and we'll turn them into your personalized ticket.
        </Text>

        {/* MEMORY TITLE */}

        <Text style={[styles.label, { color: theme.text }]}>Memory Title *</Text>

        <View style={[styles.inputContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="ticket-outline" size={20} color={theme.textMuted} />

          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder="e.g. Goa Adventure"
            placeholderTextColor={theme.textMuted}
            value={title}
            onChangeText={setTitle}
            maxLength={50}
          />
        </View>

        {/* LOCATION */}

        <Text style={[styles.label, { color: theme.text }]}>Location *</Text>

        <View style={[styles.inputContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="location-outline" size={20} color={theme.textMuted} />

          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder="e.g. Goa, India"
            placeholderTextColor={theme.textMuted}
            value={location}
            onChangeText={setLocation}
            maxLength={60}
          />
        </View>

        {/* DATE + TIME */}

        <View style={styles.row}>
          {/* DATE */}

          <View style={styles.halfInput}>
            <Text style={[styles.label, { color: theme.text }]}>Date *</Text>

            <Pressable
              style={[styles.pickerButton, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons name="calendar-outline" size={19} color={theme.textMuted} />

              <Text
                style={[
                  styles.pickerText,
                  { color: theme.text },
                  !selectedDate && { color: theme.textMuted },
                ]}
              >
                {selectedDate ? formatDate(selectedDate) : "Select date"}
              </Text>
            </Pressable>
          </View>

          {/* TIME */}

          <View style={styles.halfInput}>
            <Text style={[styles.label, { color: theme.text }]}>Time</Text>

            <Pressable
              style={[styles.pickerButton, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => setShowTimePicker(true)}
            >
              <Ionicons name="time-outline" size={19} color={theme.textMuted} />

              <Text
                style={[
                  styles.pickerText,
                  { color: theme.text },
                  !selectedTime && { color: theme.textMuted },
                ]}
              >
                {selectedTime ? formatTime(selectedTime) : "Select time"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* DATE PICKER */}

        {showDatePicker && (
          <DateTimePicker
            value={selectedDate || new Date()}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}

        {/* TIME PICKER */}

        {showTimePicker && (
          <DateTimePicker
            value={selectedTime || new Date()}
            mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleTimeChange}
          />
        )}

        {/* STORY */}

        <Text style={[styles.label, { color: theme.text }]}>Your Memory</Text>

        <View style={[styles.storyContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <TextInput
            style={[styles.storyInput, { color: theme.text }]}
            placeholder="What made this moment special?"
            placeholderTextColor={theme.textMuted}
            value={story}
            onChangeText={setStory}
            multiline
            textAlignVertical="top"
            maxLength={250}
          />

          <Text style={[styles.characterCount, { color: theme.textMuted }]}>{story.length}/250</Text>
        </View>

        {/* CATEGORY */}

        <Text style={[styles.label, { color: theme.text }]}>Category</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryContainer}
        >
          {categories.map((item) => {
            const selected = category === item;

            return (
              <Pressable
                key={item}
                style={[styles.category, { backgroundColor: theme.card, borderColor: theme.border }, selected && styles.categorySelected]}
                onPress={() => setCategory(item)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selected && styles.categoryTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* MOOD */}

        <Text style={[styles.label, { color: theme.text }]}>How did this memory make you feel?</Text>

        <View style={styles.moodGrid}>
          {moods.map((item) => {
            const selected = mood === item.name;

            return (
              <Pressable
                key={item.name}
                style={[styles.mood, { backgroundColor: theme.card, borderColor: theme.border }, selected && styles.moodSelected]}
                onPress={() => setMood(item.name)}
              >
                <Text style={styles.moodEmoji}>{item.emoji}</Text>

                <Text
                  style={[styles.moodText, selected && styles.moodTextSelected]}
                >
                  {item.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* CONTINUE */}

        <Pressable style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueText}>Choose Ticket Style</Text>

          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FC",
  },

  header: {
    height: 100,
    paddingTop: 42,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerButton: {
    width: 42,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    color: "#222",
    fontSize: 17,
    fontWeight: "700",
  },

  headerPlaceholder: {
    width: 42,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 15,
    paddingBottom: 50,
  },

  progress: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  progressStep: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#7B4DFF",
    justifyContent: "center",
    alignItems: "center",
  },

  progressStepActive: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#7B4DFF",
    justifyContent: "center",
    alignItems: "center",
  },

  progressNumber: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  progressStepInactive: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#EAEAEA",
    justifyContent: "center",
    alignItems: "center",
  },

  progressInactiveText: {
    color: "#777986",
    fontWeight: "700",
  },

  progressLineActive: {
    width: 40,
    height: 2,
    backgroundColor: "#7B4DFF",
  },

  progressLine: {
    width: 40,
    height: 2,
    backgroundColor: "#EAEAEA",
  },

  stepText: {
    textAlign: "center",
    color: "#777986",
    fontSize: 12,
    marginTop: 8,
  },

  title: {
    marginTop: 28,
    color: "#222",
    fontSize: 27,
    fontWeight: "800",
  },

  subtitle: {
    marginTop: 8,
    color: "#90919C",
    fontSize: 14,
    lineHeight: 21,
  },

  label: {
    color: "#444",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 22,
    marginBottom: 8,
  },

  inputContainer: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },

  input: {
    flex: 1,
    marginLeft: 10,
    color: "#222",
    fontSize: 14,
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  halfInput: {
    flex: 1,
  },

  pickerButton: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },

  pickerText: {
    flex: 1,
    marginLeft: 8,
    color: "#222",
    fontSize: 13,
  },

  placeholderText: {
    color: "#60616C",
  },

  storyContainer: {
    minHeight: 130,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    backgroundColor: "#FFFFFF",
    padding: 14,
  },

  storyInput: {
    minHeight: 90,
    color: "#222",
    fontSize: 14,
    lineHeight: 21,
  },

  characterCount: {
    color: "#60616C",
    fontSize: 11,
    textAlign: "right",
  },

  categoryContainer: {
    gap: 8,
    paddingVertical: 2,
  },

  category: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: "#191A22",
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },

  categorySelected: {
    backgroundColor: "#7B4DFF",
    borderColor: "#7B4DFF",
  },

  categoryText: {
    color: "#90919C",
    fontSize: 12,
    fontWeight: "600",
  },

  categoryTextSelected: {
    color: "#FFFFFF",
  },

  moodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  mood: {
    width: "31.5%",
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    alignItems: "center",
  },

  moodSelected: {
    borderColor: "#7B4DFF",
    backgroundColor: "#20183A",
  },

  moodEmoji: {
    fontSize: 23,
  },

  moodText: {
    marginTop: 4,
    color: "#858692",
    fontSize: 11,
  },

  moodTextSelected: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  continueButton: {
    height: 54,
    borderRadius: 27,
    marginTop: 28,
    backgroundColor: "#7B4DFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  continueText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
});
