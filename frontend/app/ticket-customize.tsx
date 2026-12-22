import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Image,
  Modal,
  ActivityIndicator,
  Share,
  Alert,
} from "react-native";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme } from "../context/ThemeContext";
import TicketTemplate from "../components/TicketTemplates";
import {
  createTicketOnServer,
  updateTicketOnServer,
  getTicketFromServer,
  suggestTitles,
  enhanceMemory,
} from "../utils/api";
import { Memory } from "@/types/memory";
import { getTickets } from "@/utils/storage";

export default function TicketCustomizeScreen() {
  const params = useLocalSearchParams<{
    photos: string;
    title: string;
    location: string;
    date: string;
    time: string;
    story: string;
    category: string;
    mood: string;
    template: "classic" | "collage" | "event" | "custom";
    customTemplate?: string;
    customTemplateId?: string;
    editId?: string;
  }>();

  const { theme } = useTheme();

  const ticketRef = useRef<View>(null);

  const [title, setTitle] = useState(params.title || "My Memory");

  const [location, setLocation] = useState(params.location || "My Place");

  const [story, setStory] = useState(
    params.story || "A moment worth remembering.",
  );

  const [ticketColor, setTicketColor] = useState(
    params.editId ? "#FFFFFF" : "#FFFFFF",
  );

  const selectedTemplate = params.template || "classic";

  const customTemplate = params.customTemplate
    ? JSON.parse(params.customTemplate)
    : null;

  console.log("CUSTOM TEMPLATE:", customTemplate);

  const photos = params.photos ? JSON.parse(params.photos) : [];

  console.log("CUSTOMIZE PHOTOS:", photos);
  console.log("CUSTOMIZE TEMPLATE:", customTemplate);

  const colors = [
    "#FFFFFF",
    "#FFF4E6",
    "#FFE8EF",
    "#E9F5FF",
    "#EFFFF0",
    "#F2E9FF",
    "#FFF9C4",
  ];

  const [showTitlesModal, setShowTitlesModal] = useState(false);
  const [suggestedTitles, setSuggestedTitles] = useState<string[]>([]);
  const [isLoadingTitles, setIsLoadingTitles] = useState(false);

  const [showEnhanceModal, setShowEnhanceModal] = useState(false);
  const [enhancedStory, setEnhancedStory] = useState("");
  const [isEnhancing, setIsEnhancing] = useState(false);

  const handleSuggestTitles = async () => {
    setShowTitlesModal(true);
    setIsLoadingTitles(true);
    try {
      const result = await suggestTitles({
        story: story || "",
        location: location || "",
        category: params.category || "Memory",
        mood: params.mood || "Happy",
      });
      setSuggestedTitles(result.titles || []);
    } catch (error) {
      alert("Failed to get title ideas");
      setShowTitlesModal(false);
    } finally {
      setIsLoadingTitles(false);
    }
  };

  const handleEnhanceMemory = async () => {
    if (!story) return;
    setShowEnhanceModal(true);
    setIsEnhancing(true);
    setEnhancedStory("");
    try {
      const result = await enhanceMemory({
        story,
        mood: params.mood || "Happy",
        style: "emotional",
      });
      setEnhancedStory(result.enhanced);
    } catch (error) {
      alert("Failed to enhance memory");
      setShowEnhanceModal(false);
    } finally {
      setIsEnhancing(false);
    }
  };

  useEffect(() => {
    if (params.editId) {
      loadExistingTicket();
    }
  }, [params.editId]);

  const loadExistingTicket = async () => {
    try {
      if (params.editId) {
        const existingTicket = await getTicketFromServer(params.editId);

        if (!existingTicket) {
          return;
        }

        if (existingTicket.color) {
          setTicketColor(existingTicket.color);
        }

        console.log("Editing existing ticket:", existingTicket);
      }
    } catch (error) {
      console.error("Error loading existing ticket:", error);
    }
  };

  const handleSave = async () => {
    try {
      const newTicket = {
        title,
        date: params.date || "",
        time: params.time || "",
        location,
        story,
        image: photos.length > 0 ? photos[0] : "",
        photos,
        category: params.category || "Memory",
        mood: params.mood || "",
        template: selectedTemplate,
        color: ticketColor,
      };

      let savedTicket;
      if (params.editId) {
        savedTicket = await updateTicketOnServer(params.editId, newTicket);
      } else {
        savedTicket = await createTicketOnServer(newTicket);
      }

      console.log("Ticket saved successfully:", savedTicket);

      alert("Memory Ticket saved successfully! 🎟️");

      router.replace("/");
    } catch (error) {
      console.error("Save ticket error:", error);

      alert("Unable to save ticket. Please try again.");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* HEADER */}

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.icon} />
        </Pressable>

        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {params.editId ? "Edit Ticket" : "Customize Ticket"}
        </Text>

        <Pressable onPress={handleSave}>
          <Ionicons name="checkmark" size={25} color={theme.icon} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* LIVE PREVIEW */}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Preview</Text>

        <View style={styles.previewContainer}>
          <View
            ref={ticketRef}
            collapsable={false}
            style={[styles.captureContainer, { backgroundColor: theme.background }]}
          >
            <TicketTemplate
              template={selectedTemplate}
              photos={photos}
              title={title}
              location={location}
              date={params.date}
              time={params.time}
              story={story}
              color={ticketColor}
              customTemplate={customTemplate}
            />
          </View>
        </View>

        {/* TITLE */}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Ticket Details</Text>

        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.label, { color: theme.text }]}>Memory Title</Text>
          <Pressable style={styles.aiButtonSmall} onPress={handleSuggestTitles}>
            <Text style={styles.aiButtonSmallEmoji}>💡</Text>
            <Text style={styles.aiButtonSmallText}>AI Ideas</Text>
          </Pressable>
        </View>

        <View style={[styles.inputContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="text-outline" size={19} color={theme.textMuted} />

          <TextInput
            value={title}
            onChangeText={setTitle}
            style={[styles.input, { color: theme.text }]}
            placeholder="Memory title"
            placeholderTextColor={theme.textMuted}
          />
        </View>

        {/* LOCATION */}

        <Text style={[styles.label, { color: theme.text }]}>Location</Text>

        <View style={[styles.inputContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="location-outline" size={19} color={theme.textMuted} />

          <TextInput
            value={location}
            onChangeText={setLocation}
            style={[styles.input, { color: theme.text }]}
            placeholder="Location"
            placeholderTextColor={theme.textMuted}
          />
        </View>

        {/* MEMORY */}

        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.label, { color: theme.text }]}>Memory Text</Text>
          <Pressable style={styles.aiButtonSmall} onPress={handleEnhanceMemory}>
            <Text style={styles.aiButtonSmallEmoji}>✍️</Text>
            <Text style={styles.aiButtonSmallText}>Enhance</Text>
          </Pressable>
        </View>

        <View style={[styles.storyContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <TextInput
            value={story}
            onChangeText={setStory}
            style={[styles.storyInput, { color: theme.text }]}
            placeholder="Write something about this memory..."
            placeholderTextColor={theme.textMuted}
            multiline
            maxLength={200}
          />

          <Text style={[styles.counter, { color: theme.textMuted }]}>{story.length}/200</Text>
        </View>

        {/* COLOR */}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Ticket Color</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.colorsContainer}
        >
          {colors.map((color) => {
            const selected = ticketColor === color;

            return (
              <Pressable
                key={color}
                onPress={() => setTicketColor(color)}
                style={[
                  styles.colorOption,
                  {
                    backgroundColor: color,
                  },
                  selected && styles.colorSelected,
                ]}
              >
                {selected && (
                  <Ionicons name="checkmark" size={18} color="#111111" />
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* DATE */}

        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Ionicons name="calendar-outline" size={18} color={theme.primary} />

            <View>
              <Text style={[styles.infoLabel, { color: theme.textMuted }]}>Date</Text>

              <Text style={[styles.infoValue, { color: theme.text }]}>
                {params.date || "Not selected"}
              </Text>
            </View>
          </View>

          {/* CATEGORY */}

          <View style={styles.infoItem}>
            <Ionicons name="pricetag-outline" size={18} color={theme.primary} />

            <View>
              <Text style={[styles.infoLabel, { color: theme.textMuted }]}>Category</Text>

              <Text style={[styles.infoValue, { color: theme.text }]}>
                {params.category || "Memory"}
              </Text>
            </View>
          </View>
        </View>

        {/* SAVE */}

        <Pressable style={[styles.saveButton, { backgroundColor: theme.primary }]} onPress={handleSave}>
          <Ionicons name="bookmark-outline" size={20} color="#FFFFFF" />

          <Text style={styles.saveText}>
            {params.editId ? "Save Changes" : "Save Memory Ticket"}
          </Text>
        </Pressable>

        <Pressable
          style={styles.shareButton}
          onPress={async () => {
            try {
              if (!ticketRef.current) return;
              
              const uri = await captureRef(ticketRef, {
                format: "png",
                quality: 1,
              });

              const isAvailable = await Sharing.isAvailableAsync();
              if (isAvailable) {
                await Sharing.shareAsync(uri, {
                  dialogTitle: `Share ${title}`,
                  mimeType: 'image/png',
                });
              } else {
                await Share.share({
                  message: `Check out my memory ticket: ${title} at ${location}!`,
                });
              }
            } catch (error: any) {
              Alert.alert("Error", error.message);
            }
          }}
        >
          <Ionicons name="share-outline" size={20} color="#FFFFFF" />

          <Text style={styles.shareText}>Share Ticket</Text>
        </Pressable>
      </ScrollView>

      {/* AI TITLES MODAL */}
      <Modal visible={showTitlesModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>💡 AI Title Ideas</Text>
              <Pressable onPress={() => setShowTitlesModal(false)}>
                <Ionicons name="close" size={24} color={theme.icon} />
              </Pressable>
            </View>

            {isLoadingTitles ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={[styles.modalLoadingText, { color: theme.textMuted }]}>Finding the perfect titles...</Text>
              </View>
            ) : (
              <ScrollView>
                {suggestedTitles.map((t, i) => (
                  <Pressable
                    key={i}
                    style={[styles.suggestionItem, { backgroundColor: theme.card, borderColor: theme.border }]}
                    onPress={() => {
                      setTitle(t);
                      setShowTitlesModal(false);
                    }}
                  >
                    <Text style={[styles.suggestionText, { color: theme.text }]}>{t}</Text>
                    <Ionicons name="add-circle-outline" size={22} color={theme.primary} />
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* AI ENHANCE MODAL */}
      <Modal visible={showEnhanceModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>✨ Enhance Memory</Text>
              <Pressable onPress={() => setShowEnhanceModal(false)}>
                <Ionicons name="close" size={24} color={theme.icon} />
              </Pressable>
            </View>

            {isEnhancing ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={[styles.modalLoadingText, { color: theme.textMuted }]}>Polishing your memory...</Text>
              </View>
            ) : (
              <ScrollView>
                <Text style={[styles.compareLabel, { color: theme.textMuted }]}>Original</Text>
                <View style={[styles.compareBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.compareText, { color: theme.text }]}>{story}</Text>
                </View>

                <Text style={[styles.compareLabel, { color: theme.textMuted }]}>AI Enhanced</Text>
                <View style={[styles.compareBox, styles.compareBoxEnhanced, { backgroundColor: theme.primaryLight, borderColor: theme.primary }]}>
                  <Text style={[styles.compareText, { color: theme.text }]}>{enhancedStory}</Text>
                </View>

                <View style={styles.modalActions}>
                  <Pressable
                    style={styles.modalSecondaryButton}
                    onPress={() => setShowEnhanceModal(false)}
                  >
                    <Text style={styles.modalSecondaryButtonText}>Keep Original</Text>
                  </Pressable>
                  <Pressable
                    style={styles.modalPrimaryButton}
                    onPress={() => {
                      setStory(enhancedStory);
                      setShowEnhanceModal(false);
                    }}
                  >
                    <Text style={styles.modalPrimaryButtonText}>Use Enhanced</Text>
                  </Pressable>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

    </View>
  );
}

/* =====================================================
   MEMORY TICKET PREVIEW
===================================================== */

function MemoryTicket({
  photo,
  title,
  location,
  date,
  story,
  color,
}: {
  photo?: string;
  title: string;
  location: string;
  date?: string;
  story: string;
  color: string;
}) {
  return (
    <View
      style={[
        styles.ticket,
        {
          backgroundColor: color,
        },
      ]}
    >
      {/* TOP */}

      <Text style={styles.ticketBrand}>MEMORY TICKET</Text>

      <Text style={styles.ticketTitle}>{title}</Text>

      {/* PHOTO */}

      {photo ? (
        <Image source={{ uri: photo }} style={styles.ticketImage} />
      ) : (
        <View style={styles.ticketImagePlaceholder}>
          <Ionicons name="image-outline" size={35} color="#999999" />
        </View>
      )}

      {/* STORY */}

      <Text style={styles.ticketStory} numberOfLines={2}>
        "{story}"
      </Text>

      {/* DIVIDER */}

      <View style={styles.ticketDivider} />

      {/* DETAILS */}

      <View style={styles.ticketDetails}>
        <View>
          <Text style={styles.ticketLabel}>LOCATION</Text>

          <Text style={styles.ticketValue}>{location}</Text>
        </View>

        <View>
          <Text style={styles.ticketLabel}>DATE</Text>

          <Text style={styles.ticketValue}>{date || "—"}</Text>
        </View>
      </View>

      {/* BARCODE */}

      <View style={styles.barcode}>
        <View style={{ width: 2 }} />
        <View style={{ width: 4 }} />
        <View style={{ width: 1 }} />
        <View style={{ width: 3 }} />
        <View style={{ width: 5 }} />
        <View style={{ width: 2 }} />
        <View style={{ width: 1 }} />
        <View style={{ width: 4 }} />
        <View style={{ width: 2 }} />
        <View style={{ width: 5 }} />
      </View>

      <Text style={styles.ticketNumber}>MT-2026-001</Text>

      {/* PERFORATION */}

      <View style={styles.perforation} />
    </View>
  );
}

function MemoryCollage({
  photos,
  title,
  location,
  date,
  story,
  color,
}: {
  photos: string[];
  title: string;
  location: string;
  date?: string;
  story: string;
  color: string;
}) {
  return (
    <View style={[styles.collageTicket, { backgroundColor: color }]}>
      <View style={styles.collageHeader}>
        <View>
          <Text style={styles.collageSmall}>MEMORY COLLECTION</Text>

          <Text style={styles.collageTitle}>{title}</Text>
        </View>

        <Text style={styles.collageNumber}>01</Text>
      </View>

      <View style={styles.collageGrid}>
        {photos.length === 0 ? (
          <View style={styles.collagePlaceholder}>
            <Ionicons name="images-outline" size={35} color="#777" />
          </View>
        ) : photos.length === 1 ? (
          <Image source={{ uri: photos[0] }} style={styles.collageLargeImage} />
        ) : (
          photos
            .slice(0, 4)
            .map((photo, index) => (
              <Image
                key={`${photo}-${index}`}
                source={{ uri: photo }}
                style={
                  index === 0
                    ? styles.collageLargeImage
                    : styles.collageSmallImage
                }
              />
            ))
        )}
      </View>

      <View style={styles.collageInfo}>
        <View>
          <Text style={styles.collageLabel}>DATE</Text>

          <Text style={styles.collageDate}>{date || "YOUR DATE"}</Text>
        </View>

        <View style={styles.collageVerticalLine} />

        <View style={{ flex: 1 }}>
          <Text style={styles.collageLabel}>MEMORY</Text>

          <Text style={styles.collageMemory} numberOfLines={2}>
            {story}
          </Text>
        </View>
      </View>

      <View style={styles.collageBottom}>
        <Text style={styles.collageBottomText}>{location}</Text>

        <Text style={styles.collageBottomText}>KEEP THIS MEMORY</Text>
      </View>
    </View>
  );
}

function EventTicket({
  photo,
  title,
  location,
  date,
  story,
  color,
}: {
  photo?: string;
  title: string;
  location: string;
  date?: string;
  story: string;
  color: string;
}) {
  return (
    <View style={[styles.eventTicket, { backgroundColor: color }]}>
      <View style={styles.eventTop}>
        <View>
          <Text style={styles.eventSmall}>ADMIT ONE</Text>

          <Text style={styles.eventTitle}>{title}</Text>
        </View>

        <Text style={styles.eventNumber}>001</Text>
      </View>

      {photo ? (
        <Image source={{ uri: photo }} style={styles.eventImage} />
      ) : (
        <View style={styles.eventImagePlaceholder}>
          <Ionicons name="image-outline" size={35} color="#888" />
        </View>
      )}

      <Text style={styles.eventStory} numberOfLines={3}>
        {story}
      </Text>

      <View style={styles.eventDetails}>
        <View>
          <Text style={styles.eventLabel}>DATE</Text>

          <Text style={styles.eventValue}>{date || "—"}</Text>
        </View>

        <View>
          <Text style={styles.eventLabel}>VENUE</Text>

          <Text style={styles.eventValue} numberOfLines={1}>
            {location}
          </Text>
        </View>
      </View>

      <View style={styles.eventBottom}>
        <Text style={styles.eventAdmit}>MEMORY PASS</Text>

        <View style={styles.eventBarcode}>
          {[2, 4, 1, 3, 5, 2, 1, 4, 2, 5].map((width, index) => (
            <View
              key={index}
              style={{
                width,
                height: 28,
                backgroundColor: "#EAEAEA",
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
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
    height: 100,
    paddingTop: 42,
    paddingHorizontal: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  backButton: {
    width: 35,
  },

  headerTitle: {
    color: "#222",
    fontSize: 17,
    fontWeight: "800",
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 50,
  },

  sectionTitle: {
    color: "#222",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 18,
    marginBottom: 12,
  },

  previewContainer: {
    minHeight: 330,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  captureContainer: {
    backgroundColor: "#FFFFFF",
    alignSelf: "center",
  },

  /* INPUTS */

  label: {
    color: "#444",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 12,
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
    color: "#222",
    fontSize: 14,
    marginLeft: 10,
  },

  storyContainer: {
    minHeight: 120,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    backgroundColor: "#FFFFFF",
    padding: 14,
  },

  storyInput: {
    color: "#222",
    minHeight: 80,
    fontSize: 14,
    textAlignVertical: "top",
  },

  counter: {
    color: "#62636D",
    fontSize: 10,
    textAlign: "right",
  },

  /* COLORS */

  colorsContainer: {
    gap: 12,
    paddingVertical: 5,
  },

  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#EAEAEA",
  },

  colorSelected: {
    borderColor: "#8D70FF",
    borderWidth: 3,
  },

  /* INFO */

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
  },

  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  infoLabel: {
    color: "#666773",
    fontSize: 10,
  },

  infoValue: {
    color: "#222",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 2,
  },

  /* BUTTONS */

  saveButton: {
    height: 55,
    borderRadius: 28,
    backgroundColor: "#7B4DFF",
    marginTop: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  saveText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  shareButton: {
    height: 55,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  shareText: {
    color: "#222",
    fontSize: 14,
    fontWeight: "700",
  },

  /* TICKET */

  ticket: {
    width: 245,
    minHeight: 300,
    padding: 16,
    borderRadius: 4,
    position: "relative",
  },

  ticketBrand: {
    color: "#777777",
    fontSize: 7,
    letterSpacing: 2,
    fontWeight: "900",
  },

  ticketTitle: {
    color: "#111111",
    fontSize: 21,
    fontWeight: "900",
    marginTop: 4,
    marginBottom: 10,
  },

  ticketImage: {
    width: "100%",
    height: 130,
  },

  ticketImagePlaceholder: {
    width: "100%",
    height: 130,
    backgroundColor: "#E4E4E4",
    justifyContent: "center",
    alignItems: "center",
  },

  ticketStory: {
    color: "#444444",
    fontSize: 9,
    lineHeight: 13,
    marginTop: 9,
  },

  ticketDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "#CCCCCC",
    marginVertical: 9,
  },

  ticketDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  ticketLabel: {
    color: "#888888",
    fontSize: 5,
    fontWeight: "900",
  },

  ticketValue: {
    color: "#222222",
    fontSize: 8,
    fontWeight: "800",
    marginTop: 2,
    maxWidth: 100,
  },

  barcode: {
    height: 25,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "stretch",
    gap: 2,
  },

  ticketNumber: {
    color: "#555555",
    fontSize: 6,
    marginTop: 3,
    letterSpacing: 1,
  },

  perforation: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 42,
    borderBottomWidth: 1,
    borderBottomColor: "#BBBBBB",
    borderStyle: "dashed",
  },

  collageTicket: {
    width: 245,
    minHeight: 310,
    padding: 15,
  },

  collageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  collageSmall: {
    fontSize: 7,
    color: "#777",
    letterSpacing: 1.5,
    fontWeight: "800",
  },

  collageTitle: {
    fontSize: 20,
    color: "#111",
    fontWeight: "900",
    marginTop: 3,
  },

  collageNumber: {
    fontSize: 10,
    color: "#777",
    fontWeight: "800",
  },

  collageGrid: {
    height: 145,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },

  collageLargeImage: {
    width: "65%",
    height: 145,
  },

  collageSmallImage: {
    width: "32%",
    height: 70,
  },

  collagePlaceholder: {
    width: "100%",
    height: 145,
    backgroundColor: "#E5E2DC",
    justifyContent: "center",
    alignItems: "center",
  },

  collageInfo: {
    flexDirection: "row",
    marginTop: 12,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: "#CCC",
  },

  collageLabel: {
    fontSize: 5,
    color: "#888",
    fontWeight: "800",
    letterSpacing: 1,
  },

  collageDate: {
    fontSize: 8,
    color: "#111",
    fontWeight: "800",
    marginTop: 2,
  },

  collageVerticalLine: {
    width: 1,
    height: 28,
    backgroundColor: "#CCC",
    marginHorizontal: 12,
  },

  collageMemory: {
    fontSize: 8,
    color: "#333",
    marginTop: 2,
  },

  collageBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#CCC",
  },

  collageBottomText: {
    fontSize: 6,
    color: "#777",
    fontWeight: "800",
  },

  /* EVENT */

  eventTicket: {
    width: 245,
    minHeight: 310,
    padding: 15,
  },

  eventTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  eventSmall: {
    fontSize: 7,
    color: "#777",
    letterSpacing: 2,
    fontWeight: "900",
  },

  eventTitle: {
    fontSize: 20,
    color: "#111",
    fontWeight: "900",
    marginTop: 4,
  },

  eventNumber: {
    fontSize: 14,
    color: "#777",
    fontWeight: "900",
  },

  eventImage: {
    width: "100%",
    height: 130,
    marginTop: 10,
  },

  eventImagePlaceholder: {
    width: "100%",
    height: 130,
    marginTop: 10,
    backgroundColor: "#E5E5E5",
    justifyContent: "center",
    alignItems: "center",
  },

  eventStory: {
    color: "#333",
    fontSize: 9,
    lineHeight: 13,
    marginTop: 10,
  },

  eventDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: "#CCC",
  },

  eventLabel: {
    fontSize: 5,
    color: "#888",
    fontWeight: "900",
  },

  eventValue: {
    fontSize: 8,
    color: "#111",
    fontWeight: "800",
    marginTop: 2,
    maxWidth: 105,
  },

  eventBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#CCC",
  },

  eventAdmit: {
    fontSize: 6,
    color: "#555",
    fontWeight: "900",
    letterSpacing: 1,
  },

  eventBarcode: {
    height: 28,
    flexDirection: "row",
    gap: 2,
    alignItems: "stretch",
  },

  /* AI FEATURES STYLES */

  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  aiButtonSmall: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F2FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  aiButtonSmallEmoji: {
    fontSize: 12,
    marginRight: 4,
  },
  aiButtonSmallText: {
    color: "#6C63FF",
    fontSize: 11,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
  },
  modalLoading: {
    paddingVertical: 40,
    alignItems: "center",
  },
  modalLoadingText: {
    marginTop: 12,
    color: "#666",
    fontSize: 14,
  },
  suggestionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EAEAEA",
  },
  suggestionText: {
    fontSize: 15,
    color: "#333",
    flex: 1,
    marginRight: 10,
  },
  compareLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#888",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  compareBox: {
    backgroundColor: "#F9F9F9",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  compareBoxEnhanced: {
    backgroundColor: "#F4F2FF",
    borderColor: "#E5E1FF",
  },
  compareText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 10,
    marginBottom: 20,
  },
  modalSecondaryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#F0F0F0",
    alignItems: "center",
  },
  modalSecondaryButtonText: {
    color: "#555",
    fontWeight: "700",
    fontSize: 14,
  },
  modalPrimaryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#6C63FF",
    alignItems: "center",
  },
  modalPrimaryButtonText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 14,
  },
});
