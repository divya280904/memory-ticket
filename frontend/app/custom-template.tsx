import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { getCustomTemplates, saveCustomTemplates } from "@/utils/storage";

const backgroundColors = [
  "#FFFFFF",
  "#FFF4E6",
  "#FFE8EF",
  "#E9F5FF",
  "#EFFFF0",
  "#F2E9FF",
  "#FFF9C4",
  "#111111",
];

const accentColors = [
  "#6C63FF",
  "#FF6B6B",
  "#FF9F43",
  "#2ECC71",
  "#3498DB",
  "#9B59B6",
  "#111111",
];

const layouts = [
  {
    id: "top",
    name: "Classic",
    icon: "image-outline" as const,
  },
  {
    id: "center",
    name: "Centered",
    icon: "scan-outline" as const,
  },
  {
    id: "grid",
    name: "Collage",
    icon: "grid-outline" as const,
  },
];

export default function CustomTemplateScreen() {
  const [templateName, setTemplateName] = useState("My Template");
  const [backgroundColor, setBackgroundColor] = useState("#FFFFFF");

  const [accentColor, setAccentColor] = useState("#6C63FF");

  const [selectedLayout, setSelectedLayout] = useState("top");

  const [showDate, setShowDate] = useState(true);
  const [showLocation, setShowLocation] = useState(true);
  const [showStory, setShowStory] = useState(true);
  const [showBarcode, setShowBarcode] = useState(true);

  const handleSave = async () => {
    if (!templateName.trim()) {
      Alert.alert("Template Name", "Please enter a name for your template.");
      return;
    }

    try {
      const existingTemplates = await getCustomTemplates();

      const newTemplate = {
        id: `custom-${Date.now()}`,
        name: templateName.trim(),
        type: "custom",

        background: {
          type: "solid",
          color: backgroundColor,
        },

        accentColor,

        layout: {
          photoPosition: selectedLayout,
        },

        elements: {
          date: showDate,
          location: showLocation,
          story: showStory,
          barcode: showBarcode,
        },

        createdAt: new Date().toISOString(),
      };

      const updatedTemplates = [newTemplate, ...existingTemplates];

      await saveCustomTemplates(updatedTemplates);

      Alert.alert(
        "Template Saved 🎨",
        `"${newTemplate.name}" has been added to My Templates.`,
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ],
      );
    } catch (error) {
      console.error("Error saving custom template:", error);

      Alert.alert("Error", "Unable to save template. Please try again.");
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}

      <View style={styles.header}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>

        <Text style={styles.headerTitle}>Create Template</Text>

        <Pressable onPress={handleSave}>
          <Ionicons name="checkmark" size={25} color="#FFFFFF" />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* PREVIEW */}

        <Text style={styles.sectionTitle}>Preview</Text>

        <View
          style={[
            styles.preview,
            {
              backgroundColor: backgroundColor,
              borderColor: accentColor,
            },
          ]}
        >
          <Text style={[styles.previewSmall, { color: accentColor }]}>
            MEMORY TICKET
          </Text>

          <Text
            style={[
              styles.previewTitle,
              backgroundColor === "#111111" && styles.lightText,
            ]}
          >
            Your Memory
          </Text>

          {selectedLayout === "grid" ? (
            <View style={styles.previewGrid}>
              <View
                style={[styles.previewGridLarge, { borderColor: accentColor }]}
              >
                <Ionicons name="image-outline" size={30} color={accentColor} />
              </View>

              <View
                style={[styles.previewGridSmall, { borderColor: accentColor }]}
              />

              <View
                style={[styles.previewGridSmall, { borderColor: accentColor }]}
              />
            </View>
          ) : (
            <View
              style={[
                styles.previewPhoto,
                {
                  borderColor: accentColor,
                  alignSelf: selectedLayout === "center" ? "center" : "stretch",
                },
              ]}
            >
              <Ionicons name="image-outline" size={40} color={accentColor} />
            </View>
          )}

          {showStory && (
            <Text
              style={[
                styles.previewStory,
                backgroundColor === "#111111" && styles.lightText,
              ]}
            >
              A moment worth remembering...
            </Text>
          )}

          <View
            style={[styles.previewDivider, { backgroundColor: accentColor }]}
          />

          <View style={styles.previewDetails}>
            {showLocation && (
              <View>
                <Text style={[styles.previewLabel, { color: accentColor }]}>
                  LOCATION
                </Text>

                <Text
                  style={[
                    styles.previewValue,
                    backgroundColor === "#111111" && styles.lightText,
                  ]}
                >
                  Your Place
                </Text>
              </View>
            )}

            {showDate && (
              <View>
                <Text style={[styles.previewLabel, { color: accentColor }]}>
                  DATE
                </Text>

                <Text
                  style={[
                    styles.previewValue,
                    backgroundColor === "#111111" && styles.lightText,
                  ]}
                >
                  Your Date
                </Text>
              </View>
            )}
          </View>

          {showBarcode && (
            <View style={styles.barcode}>
              {[2, 4, 1, 3, 5, 2, 1, 4, 2, 5].map((width, index) => (
                <View
                  key={index}
                  style={{
                    width,
                    height: 28,
                    backgroundColor:
                      backgroundColor === "#111111" ? "#FFFFFF" : "#111111",
                  }}
                />
              ))}
            </View>
          )}
        </View>

        {/* TEMPLATE NAME */}

        <Text style={styles.sectionTitle}>Template Name</Text>

        <TextInput
          value={templateName}
          onChangeText={setTemplateName}
          style={styles.textInput}
          placeholder="e.g. My Travel Ticket"
          placeholderTextColor="#888888"
        />

        {/* BACKGROUND */}

        <Text style={styles.sectionTitle}>Background</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.colorRow}
        >
          {backgroundColors.map((color) => {
            const selected = backgroundColor === color;

            return (
              <Pressable
                key={color}
                onPress={() => setBackgroundColor(color)}
                style={[
                  styles.colorCircle,
                  {
                    backgroundColor: color,
                  },
                  selected && styles.selectedColor,
                ]}
              >
                {selected && (
                  <Ionicons
                    name="checkmark"
                    size={18}
                    color={color === "#111111" ? "#FFFFFF" : "#111111"}
                  />
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ACCENT */}

        <Text style={styles.sectionTitle}>Accent Color</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.colorRow}
        >
          {accentColors.map((color) => {
            const selected = accentColor === color;

            return (
              <Pressable
                key={color}
                onPress={() => setAccentColor(color)}
                style={[
                  styles.colorCircle,
                  {
                    backgroundColor: color,
                  },
                  selected && styles.selectedColor,
                ]}
              >
                {selected && (
                  <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* PHOTO LAYOUT */}

        <Text style={styles.sectionTitle}>Photo Layout</Text>

        <View style={styles.layoutRow}>
          {layouts.map((layout) => {
            const selected = selectedLayout === layout.id;

            return (
              <Pressable
                key={layout.id}
                onPress={() => setSelectedLayout(layout.id)}
                style={[styles.layoutCard, selected && styles.layoutSelected]}
              >
                <Ionicons
                  name={layout.icon}
                  size={25}
                  color={selected ? "#6C63FF" : "#777777"}
                />

                <Text
                  style={[
                    styles.layoutText,
                    selected && styles.layoutTextSelected,
                  ]}
                >
                  {layout.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* ELEMENTS */}

        <Text style={styles.sectionTitle}>Ticket Elements</Text>

        <ElementToggle
          title="Date"
          icon="calendar-outline"
          enabled={showDate}
          onPress={() => setShowDate(!showDate)}
        />

        <ElementToggle
          title="Location"
          icon="location-outline"
          enabled={showLocation}
          onPress={() => setShowLocation(!showLocation)}
        />

        <ElementToggle
          title="Memory Story"
          icon="document-text-outline"
          enabled={showStory}
          onPress={() => setShowStory(!showStory)}
        />

        <ElementToggle
          title="Barcode"
          icon="barcode-outline"
          enabled={showBarcode}
          onPress={() => setShowBarcode(!showBarcode)}
        />

        {/* SAVE */}

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Ionicons name="checkmark-circle-outline" size={21} color="#FFFFFF" />

          <Text style={styles.saveText}>Save Template</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function ElementToggle({
  title,
  icon,
  enabled,
  onPress,
}: {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  enabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.elementRow} onPress={onPress}>
      <View style={styles.elementLeft}>
        <Ionicons name={icon} size={20} color="#6C63FF" />

        <Text style={styles.elementText}>{title}</Text>
      </View>

      <View style={[styles.switch, enabled && styles.switchEnabled]}>
        <View
          style={[styles.switchCircle, enabled && styles.switchCircleEnabled]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FC",
  },

  header: {
    height: 90,
    backgroundColor: "#6C63FF",
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 15,
  },

  headerButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

  content: {
    padding: 20,
    paddingBottom: 50,
  },

  sectionTitle: {
    marginTop: 22,
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "700",
    color: "#222222",
  },

  preview: {
    minHeight: 430,
    borderRadius: 20,
    borderWidth: 2,
    padding: 20,
    alignItems: "center",
  },

  previewSmall: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },

  previewTitle: {
    marginTop: 8,
    fontSize: 25,
    fontWeight: "800",
    color: "#222222",
    textAlign: "center",
  },

  lightText: {
    color: "#FFFFFF",
  },

  previewPhoto: {
    width: "100%",
    height: 180,
    marginTop: 18,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  previewGrid: {
    width: "100%",
    height: 120,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },

  previewGridLarge: {
    width: "65%",
    height: 120,
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  previewGridSmall: {
    width: "30%",
    height: 57,
    borderWidth: 1,
    borderRadius: 8,
  },

  previewStory: {
    marginTop: 14,
    color: "#555555",
    fontSize: 13,
    textAlign: "center",
  },

  previewDivider: {
    width: "100%",
    height: 1,
    marginVertical: 18,
  },

  previewDetails: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
  },

  previewLabel: {
    fontSize: 9,
    fontWeight: "700",
  },

  previewValue: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: "600",
    color: "#333333",
  },

  barcode: {
    marginTop: 18,
    height: 30,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  textInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 52,
    fontSize: 15,
    color: "#222222",
    borderWidth: 1,
    borderColor: "#E2E0EC",
  },

  colorRow: {
    gap: 12,
    paddingVertical: 5,
  },

  colorCircle: {
    width: 43,
    height: 43,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#DDDDDD",
    alignItems: "center",
    justifyContent: "center",
  },

  selectedColor: {
    borderWidth: 3,
    borderColor: "#6C63FF",
  },

  layoutRow: {
    flexDirection: "row",
    gap: 10,
  },

  layoutCard: {
    flex: 1,
    height: 80,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E0EC",
  },

  layoutSelected: {
    borderColor: "#6C63FF",
    backgroundColor: "#F0EEFF",
  },

  layoutText: {
    marginTop: 6,
    fontSize: 12,
    color: "#777777",
  },

  layoutTextSelected: {
    color: "#6C63FF",
    fontWeight: "700",
  },

  elementRow: {
    height: 58,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 15,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  elementLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  elementText: {
    fontSize: 15,
    color: "#333333",
    fontWeight: "500",
  },

  switch: {
    width: 46,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#DDDDDD",
    padding: 3,
    justifyContent: "center",
  },

  switchEnabled: {
    backgroundColor: "#6C63FF",
  },

  switchCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },

  switchCircleEnabled: {
    alignSelf: "flex-end",
  },

  saveButton: {
    height: 55,
    borderRadius: 16,
    backgroundColor: "#6C63FF",
    marginTop: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  saveText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
