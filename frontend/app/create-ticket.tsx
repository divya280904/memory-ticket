import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  Alert,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { getTicketFromServer } from "@/utils/api";
import { useTheme } from "../context/ThemeContext";

const MAX_PHOTOS = 6;

export default function CreateTicketScreen() {
  const { theme } = useTheme();
  const params = useLocalSearchParams<{
    editId?: string;
    selectedDate?: string;
  }>();
  const [photos, setPhotos] = useState<string[]>([]);

  useEffect(() => {
    if (params.editId) {
      loadTicketForEdit();
    }
  }, [params.editId]);

  const loadTicketForEdit = async () => {
    try {
      if (params.editId) {
        const ticket = await getTicketFromServer(params.editId);

        if (!ticket) {
          Alert.alert("Error", "Memory ticket not found.");
          return;
        }

        console.log("Editing ticket:", ticket);

        if (ticket.photos && ticket.photos.length > 0) {
          setPhotos(ticket.photos);
        } else if (ticket.image) {
          setPhotos([ticket.image]);
        }
      }
    } catch (error) {
      console.error("Error loading ticket for edit:", error);
    }
  };

  const pickPhotos = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow photo access to create your memory ticket.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS,
      quality: 0.9,
    });

    if (!result.canceled) {
      const selectedPhotos = result.assets.map((asset) => asset.uri);

      setPhotos(selectedPhotos);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((currentPhotos) => currentPhotos.filter((_, i) => i !== index));
  };

  const handleContinue = () => {
    if (photos.length === 0) {
      Alert.alert(
        "Add Photos",
        "Please select at least one photo.",
      );
      return;
    }

    router.push({
      pathname: "/ticket-details",
      params: {
        photos: JSON.stringify(photos),

        // Pass calendar date forward
        selectedDate: params.selectedDate || "",
      },
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* HEADER */}

      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.icon} />
        </Pressable>

        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {params.editId ? "Edit Ticket" : "Create Ticket"}
        </Text>

        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* STEP INDICATOR */}

        <View style={styles.steps}>
          <View style={styles.stepActive}>
            <Text style={styles.stepActiveText}>1</Text>
          </View>

          <View style={styles.stepLine} />

          <View style={styles.step}>
            <Text style={styles.stepText}>2</Text>
          </View>

          <View style={styles.stepLine} />

          <View style={[styles.step, { backgroundColor: theme.border }]}>
            <Text style={styles.stepText}>3</Text>
          </View>
        </View>

        <Text style={[styles.stepLabel, { color: theme.textMuted }]}>Step 1 of 3</Text>

        {/* TITLE */}

        <Text style={[styles.title, { color: theme.text }]}>
          {params.editId ? "Edit your memories" : "Choose your memories"}
        </Text>

        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Select up to 6 photos to turn your memories into a beautiful ticket.
        </Text>

        {/* PHOTO AREA */}

        {photos.length === 0 ? (
          <Pressable style={[styles.emptyPhotoBox, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={pickPhotos}>
            <View style={styles.cameraCircle}>
              <Ionicons name="images-outline" size={34} color="#FFFFFF" />
            </View>

            <Text style={[styles.emptyTitle, { color: theme.text }]}>Add Photos</Text>

            <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
              Choose photos from your gallery
            </Text>

            <View style={styles.addButton}>
              <Ionicons name="add" size={20} color="#FFFFFF" />

              <Text style={styles.addButtonText}>Select Photos</Text>
            </View>
          </Pressable>
        ) : (
          <View style={styles.photoSection}>
            <View style={styles.photoHeader}>
              <Text style={[styles.photoCount, { color: theme.text }]}>
                {photos.length} {photos.length === 1 ? "photo" : "photos"}
              </Text>

              {photos.length < MAX_PHOTOS && (
                <Pressable onPress={pickPhotos} style={styles.addMoreButton}>
                  <Ionicons name="add" size={18} color="#FFFFFF" />

                  <Text style={styles.addMoreText}>Add More</Text>
                </Pressable>
              )}
            </View>

            <View style={styles.photoGrid}>
              {photos.map((uri, index) => (
                <View key={`${uri}-${index}`} style={styles.photoWrapper}>
                  <Image source={{ uri }} style={styles.photo} />

                  <Pressable
                    style={styles.removeButton}
                    onPress={() => removePhoto(index)}
                  >
                    <Ionicons name="close" size={16} color="#FFFFFF" />
                  </Pressable>

                  <View style={styles.photoNumber}>
                    <Text style={styles.photoNumberText}>{index + 1}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* TIP */}

        <View style={[styles.tip, { backgroundColor: theme.card }]}>
          <Ionicons name="sparkles-outline" size={20} color={theme.primary} />

          <Text style={[styles.tipText, { color: theme.textMuted }]}>
            Tip: Use photos from the same memory, trip, event, or special day.
          </Text>
        </View>

        {/* CONTINUE */}

        <Pressable
          style={[
            styles.continueButton,
            photos.length === 0 && styles.continueButtonDisabled,
          ]}
          onPress={handleContinue}
        >
          <Text style={styles.continueText}>Continue</Text>

          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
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
    height: 100,
    paddingTop: 42,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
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
    paddingTop: 20,
    paddingBottom: 50,
  },

  steps: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  stepActive: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#7B4DFF",
    justifyContent: "center",
    alignItems: "center",
  },

  stepActiveText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  step: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#EAEAEA",
    justifyContent: "center",
    alignItems: "center",
  },

  stepText: {
    color: "#777986",
    fontWeight: "700",
  },

  stepLine: {
    width: 45,
    height: 1,
    backgroundColor: "#EAEAEA",
  },

  stepLabel: {
    textAlign: "center",
    marginTop: 10,
    color: "#777986",
    fontSize: 12,
  },

  title: {
    marginTop: 30,
    color: "#222",
    fontSize: 28,
    fontWeight: "800",
  },

  subtitle: {
    marginTop: 8,
    color: "#90919C",
    fontSize: 15,
    lineHeight: 22,
  },

  emptyPhotoBox: {
    height: 350,
    marginTop: 28,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderStyle: "dashed",
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },

  cameraCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#7B4DFF",
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    marginTop: 18,
    color: "#222",
    fontSize: 19,
    fontWeight: "700",
  },

  emptySubtitle: {
    marginTop: 6,
    color: "#777986",
    fontSize: 13,
  },

  addButton: {
    marginTop: 22,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 22,
    backgroundColor: "#7B4DFF",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  photoSection: {
    marginTop: 28,
  },

  photoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  photoCount: {
    color: "#222",
    fontSize: 15,
    fontWeight: "700",
  },

  addMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 15,
    backgroundColor: "#EAEAEA",
    gap: 4,
  },

  addMoreText: {
    color: "#222",
    fontSize: 12,
    fontWeight: "600",
  },

  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  photoWrapper: {
    width: "31.5%",
    aspectRatio: 1,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#EAEAEA",
  },

  photo: {
    width: "100%",
    height: "100%",
  },

  removeButton: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
  },

  photoNumber: {
    position: "absolute",
    bottom: 7,
    left: 7,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#7B4DFF",
    justifyContent: "center",
    alignItems: "center",
  },

  photoNumberText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },

  tip: {
    marginTop: 22,
    padding: 15,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },

  tipText: {
    flex: 1,
    marginLeft: 10,
    color: "#92939D",
    fontSize: 12,
    lineHeight: 18,
  },

  continueButton: {
    marginTop: 25,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#7B4DFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  continueButtonDisabled: {
    opacity: 0.4,
  },

  continueText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  notFound: {
    flex: 1,
  },
});
