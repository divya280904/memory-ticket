import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { addMemory } from "@/utils/storage";
import { Memory } from "@/types/memory";

const categories = [
  "Travel",
  "Family",
  "Friends",
  "College",
  "Birthday",
  "Achievement",
  "Other",
];

const moods = [
  { label: "Happy", emoji: "😊" },
  { label: "Excited", emoji: "🤩" },
  { label: "Peaceful", emoji: "😌" },
  { label: "Grateful", emoji: "🥰" },
  { label: "Nostalgic", emoji: "🥹" },
  { label: "Love", emoji: "❤️" },
];

export default function CreateMemoryScreen() {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [story, setStory] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedMood, setSelectedMood] = useState("");
  const [image, setImage] = useState<string | null>(null);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow photo access to add a memory photo.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a memory title.");
      return;
    }

    if (!selectedCategory) {
      Alert.alert("Missing category", "Please select a category.");
      return;
    }

    if (!selectedMood) {
      Alert.alert("Missing mood", "Please select how you felt.");
      return;
    }

    const newMemory: Memory = {
      id: Date.now().toString(),
      title: title.trim(),
      date: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      location: location.trim() || "Unknown location",
      description: story.trim() || "A special moment worth remembering.",
      category: selectedCategory,
      mood: selectedMood,
      image,
    };

    await addMemory(newMemory);

    Alert.alert(
      "Memory Saved 🎟️",
      "Your memory has been created successfully.",
      [
        {
          text: "View Memories",
          onPress: () => router.replace("/(tabs)"),
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}

        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={23} color="#222222" />
          </Pressable>

          <Text style={styles.headerTitle}>Create Memory</Text>

          <View style={{ width: 42 }} />
        </View>

        {/* Photo */}

        <Text style={styles.sectionTitle}>Add a Photo</Text>

        <Pressable style={styles.photoContainer} onPress={pickImage}>
          {image ? (
            <>
              <Image source={{ uri: image }} style={styles.selectedImage} />

              <View style={styles.changePhoto}>
                <Ionicons name="camera-outline" size={18} color="#FFFFFF" />

                <Text style={styles.changePhotoText}>Change Photo</Text>
              </View>
            </>
          ) : (
            <>
              <Ionicons name="camera-outline" size={42} color="#6C63FF" />

              <Text style={styles.photoTitle}>Add a photo</Text>

              <Text style={styles.photoSubtitle}>
                Choose a special moment from your gallery
              </Text>
            </>
          )}
        </Pressable>

        {/* Title */}

        <Text style={styles.sectionTitle}>Memory Title</Text>

        <TextInput
          style={styles.input}
          placeholder="Give your memory a name..."
          placeholderTextColor="#999999"
          value={title}
          onChangeText={setTitle}
        />

        {/* Date */}

        <Text style={styles.sectionTitle}>Date</Text>

        <Pressable style={styles.dateInput}>
          <Ionicons name="calendar-outline" size={21} color="#6C63FF" />

          <Text style={styles.dateText}>August 11, 2026</Text>
        </Pressable>

        {/* Location */}

        <Text style={styles.sectionTitle}>Location</Text>

        <View style={styles.inputWithIcon}>
          <Ionicons name="location-outline" size={21} color="#6C63FF" />

          <TextInput
            style={styles.iconInput}
            placeholder="Where did this happen?"
            placeholderTextColor="#999999"
            value={location}
            onChangeText={setLocation}
          />
        </View>

        {/* Category */}

        <Text style={styles.sectionTitle}>Category</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.categoryContainer}>
            {categories.map((category) => (
              <Pressable
                key={category}
                style={[
                  styles.category,
                  selectedCategory === category && styles.selectedCategory,
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category &&
                      styles.selectedCategoryText,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        {/* Mood */}

        <Text style={styles.sectionTitle}>How did you feel?</Text>

        <View style={styles.moodContainer}>
          {moods.map((mood) => (
            <Pressable
              key={mood.label}
              style={[
                styles.mood,
                selectedMood === mood.label && styles.selectedMood,
              ]}
              onPress={() => setSelectedMood(mood.label)}
            >
              <Text style={styles.moodEmoji}>{mood.emoji}</Text>

              <Text
                style={[
                  styles.moodText,
                  selectedMood === mood.label && styles.selectedMoodText,
                ]}
              >
                {mood.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Story */}

        <Text style={styles.sectionTitle}>Your Story</Text>

        <TextInput
          style={styles.storyInput}
          placeholder="Tell the story behind this memory..."
          placeholderTextColor="#999999"
          value={story}
          onChangeText={setStory}
          multiline
          textAlignVertical="top"
          maxLength={1000}
        />

        <Text style={styles.characterCount}>{story.length}/1000</Text>

        {/* Save */}

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Ionicons name="ticket-outline" size={22} color="#FFFFFF" />

          <Text style={styles.saveButtonText}>Save Memory</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FC",
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#222222",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333333",
    marginTop: 20,
    marginBottom: 10,
  },

  photoContainer: {
    height: 220,
    borderRadius: 20,
    backgroundColor: "#E9E7FF",
    borderWidth: 1,
    borderColor: "#D8D5FF",
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  selectedImage: {
    width: "100%",
    height: "100%",
  },

  photoTitle: {
    marginTop: 10,
    fontSize: 17,
    fontWeight: "700",
    color: "#6C63FF",
  },

  photoSubtitle: {
    marginTop: 5,
    fontSize: 12,
    color: "#777777",
    textAlign: "center",
  },

  changePhoto: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.65)",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
  },

  changePhotoText: {
    marginLeft: 6,
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },

  input: {
    height: 54,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#222222",
  },

  dateInput: {
    height: 54,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },

  dateText: {
    marginLeft: 12,
    fontSize: 15,
    color: "#333333",
  },

  inputWithIcon: {
    height: 54,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },

  iconInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: "#222222",
  },

  categoryContainer: {
    flexDirection: "row",
    gap: 8,
  },

  category: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },

  selectedCategory: {
    backgroundColor: "#6C63FF",
    borderColor: "#6C63FF",
  },

  categoryText: {
    color: "#666666",
    fontSize: 13,
    fontWeight: "600",
  },

  selectedCategoryText: {
    color: "#FFFFFF",
  },

  moodContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  mood: {
    width: "30%",
    minHeight: 75,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    justifyContent: "center",
    alignItems: "center",
  },

  selectedMood: {
    backgroundColor: "#E9E7FF",
    borderColor: "#6C63FF",
  },

  moodEmoji: {
    fontSize: 25,
  },

  moodText: {
    marginTop: 4,
    fontSize: 12,
    color: "#666666",
  },

  selectedMoodText: {
    color: "#6C63FF",
    fontWeight: "700",
  },

  storyInput: {
    minHeight: 130,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    padding: 16,
    fontSize: 15,
    color: "#222222",
  },

  characterCount: {
    textAlign: "right",
    marginTop: 5,
    color: "#999999",
    fontSize: 11,
  },

  saveButton: {
    height: 56,
    borderRadius: 15,
    backgroundColor: "#6C63FF",
    marginTop: 30,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  saveButtonText: {
    marginLeft: 8,
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
});
