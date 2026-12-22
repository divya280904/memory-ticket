import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { generateAITemplate } from "../utils/api";

const STYLES = [
  "Minimal",
  "Vintage",
  "Aesthetic",
  "Cute",
  "Elegant",
  "Dark",
  "Colorful",
  "Polaroid",
  "Scrapbook",
  "Cinematic",
];

export default function AIGeneratorScreen() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [mood, setMood] = useState("");
  const [location, setLocation] = useState("");
  const [story, setStory] = useState("");
  const [photoCount, setPhotoCount] = useState("1");
  const [selectedStyle, setSelectedStyle] = useState("Minimal");

  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!title || !story) {
      Alert.alert("Required Fields", "Please enter at least a title and story.");
      return;
    }

    try {
      setIsGenerating(true);

      const template = await generateAITemplate({
        title,
        category: category || "Memory",
        mood: mood || "Happy",
        location: location || "Unknown",
        story,
        photoCount: parseInt(photoCount) || 1,
        style: selectedStyle.toLowerCase(),
      });

      router.push({
        pathname: "/ai-preview",
        params: {
          template: JSON.stringify(template),
        },
      });
    } catch (error: any) {
      console.error(error);
      Alert.alert("Error", error.message || "Failed to generate design. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (isGenerating) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingEmoji}>✨</Text>
        <Text style={styles.loadingTitle}>Creating your memory design...</Text>
        <Text style={styles.loadingText}>AI is crafting the perfect layout</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111" />
        </Pressable>
        <Text style={styles.headerTitle}>AI Designer</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.sectionDescription}>
          Tell us about your memory, and our AI will create a personalized ticket design just for you.
        </Text>

        <Text style={styles.label}>Memory Title</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="e.g. Summer in Tokyo"
            placeholderTextColor="#999"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="e.g. Travel"
                placeholderTextColor="#999"
                value={category}
                onChangeText={setCategory}
              />
            </View>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Mood</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="e.g. Joyful"
                placeholderTextColor="#999"
                value={mood}
                onChangeText={setMood}
              />
            </View>
          </View>
        </View>

        <Text style={styles.label}>Location</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Where did this happen?"
            placeholderTextColor="#999"
            value={location}
            onChangeText={setLocation}
          />
        </View>

        <Text style={styles.label}>The Story</Text>
        <View style={[styles.inputContainer, styles.textAreaContainer]}>
          <TextInput
            style={styles.textArea}
            placeholder="What made this memory special?"
            placeholderTextColor="#999"
            value={story}
            onChangeText={setStory}
            multiline
            textAlignVertical="top"
          />
        </View>

        <Text style={styles.label}>Number of Photos</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="1"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={photoCount}
            onChangeText={setPhotoCount}
          />
        </View>

        <Text style={styles.label}>Choose a Style</Text>
        <View style={styles.stylesGrid}>
          {STYLES.map((style) => (
            <Pressable
              key={style}
              style={[
                styles.styleChip,
                selectedStyle === style && styles.styleChipSelected,
              ]}
              onPress={() => setSelectedStyle(style)}
            >
              <Text
                style={[
                  styles.styleChipText,
                  selectedStyle === style && styles.styleChipTextSelected,
                ]}
              >
                {style}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.generateButton} onPress={handleGenerate}>
          <Text style={styles.generateButtonEmoji}>✨</Text>
          <Text style={styles.generateButtonText}>Generate Template</Text>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: "#FFFFFF",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  sectionDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 22,
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#444",
    marginBottom: 8,
    marginTop: 16,
  },
  inputContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    paddingHorizontal: 16,
    height: 52,
    justifyContent: "center",
  },
  input: {
    fontSize: 15,
    color: "#222",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  textAreaContainer: {
    height: 120,
    paddingVertical: 16,
  },
  textArea: {
    flex: 1,
    fontSize: 15,
    color: "#222",
  },
  stylesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 8,
  },
  styleChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  styleChipSelected: {
    backgroundColor: "#6C63FF",
    borderColor: "#6C63FF",
  },
  styleChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  styleChipTextSelected: {
    color: "#FFFFFF",
  },
  generateButton: {
    backgroundColor: "#6C63FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    borderRadius: 28,
    marginTop: 40,
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  generateButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  generateButtonEmoji: {
    fontSize: 18,
    marginRight: 8,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F8F7FC",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingEmoji: {
    fontSize: 40,
    marginTop: 20,
  },
  loadingTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
    marginTop: 16,
    textAlign: "center",
  },
  loadingText: {
    fontSize: 15,
    color: "#777",
    marginTop: 8,
    textAlign: "center",
  },
});
