import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import TicketTemplate from "../components/TicketTemplates";
import { getCustomTemplates, saveCustomTemplates } from "@/utils/storage";
import { useTheme } from "../context/ThemeContext";

type Template = "classic" | "collage" | "event" | "custom";

export default function TicketTemplateScreen() {
  const params = useLocalSearchParams<{
    photos: string;
    title: string;
    location: string;
    date: string;
    time: string;
    story: string;
    category: string;
    mood: string;
  }>();

  const [selectedTemplate, setSelectedTemplate] = useState<Template>("classic");
  const [customTemplates, setCustomTemplates] = useState<any[]>([]);
  const [selectedCustomTemplate, setSelectedCustomTemplate] = useState<any>(null);

  const { theme } = useTheme();

  const photos = params.photos ? JSON.parse(params.photos) : [];

  useEffect(() => {
    loadCustomTemplates();
  }, []);

  const loadCustomTemplates = async () => {
    try {
      const templates = await getCustomTemplates();
      setCustomTemplates(templates);
    } catch (error) {
      console.error("Error loading custom templates:", error);
    }
  };

  const handleDeleteCustomTemplate = (templateId: string) => {
    Alert.alert(
      "Delete Template",
      "Are you sure you want to delete this custom template?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const updatedTemplates = customTemplates.filter(
                (template) => template.id !== templateId,
              );

              await saveCustomTemplates(updatedTemplates);

              setCustomTemplates(updatedTemplates);

              // If deleted template was selected
              if (selectedCustomTemplate?.id === templateId) {
                setSelectedCustomTemplate(null);
                setSelectedTemplate("classic");
              }
            } catch (error) {
              console.error("Error deleting custom template:", error);

              Alert.alert("Error", "Unable to delete template.");
            }
          },
        },
      ],
    );
  };

  const handleContinue = () => {
  console.log("Selected template:", selectedTemplate);
  console.log("Selected custom template:", selectedCustomTemplate);

  router.push({
    pathname: "/ticket-customize",
    params: {
      ...params,
      template: selectedTemplate,
      customTemplate:
        selectedTemplate === "custom" && selectedCustomTemplate
          ? JSON.stringify(selectedCustomTemplate)
          : "",
    },
  });
};

  const handleCustomTemplate = () => {
    router.push("/custom-template");
  };

  const handleAITemplate = () => {
    alert("AI template generator coming next 🤖");
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* HEADER */}

      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <Pressable style={[styles.headerButton, { backgroundColor: theme.card, shadowColor: theme.icon }]} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.icon} />
        </Pressable>

        <Text style={[styles.headerTitle, { color: theme.text }]}>Choose Style</Text>

        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* PROGRESS */}

        <View style={styles.progress}>
          <View style={styles.completedStep}>
            <Ionicons name="checkmark" size={15} color="#FFFFFF" />
          </View>

          <View style={[styles.activeLine, { backgroundColor: theme.primary }]} />

          <View style={styles.completedStep}>
            <Ionicons name="checkmark" size={15} color="#FFFFFF" />
          </View>

          <View style={[styles.activeLine, { backgroundColor: theme.primary }]} />

          <View style={styles.activeStep}>
            <Text style={styles.activeStepText}>3</Text>
          </View>
        </View>

        <Text style={[styles.stepText, { color: theme.textMuted }]}>Step 3 of 3</Text>

        {/* TITLE */}

        <Text style={[styles.title, { color: theme.text }]}>Choose your ticket style</Text>

        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Pick a design that matches your memory. You can customize it next.
        </Text>

        {/* =====================================
            BUILT-IN TEMPLATES
        ===================================== */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Built-in Templates</Text>

            <Text style={[styles.sectionSubtitle, { color: theme.textMuted }]}>Ready-to-use designs</Text>
          </View>

          <Ionicons name="sparkles-outline" size={20} color={theme.primary} />
        </View>

        {/* CLASSIC */}

        <TemplateCard
          selected={selectedTemplate === "classic"}
          onPress={() => setSelectedTemplate("classic")}
          name="Classic Ticket"
          description="Clean, timeless memory ticket"
          preview={
            <TicketTemplate
              template="classic"
              photos={photos}
              title={params.title}
              location={params.location}
              date={params.date}
            />
          }
        />

        {/* COLLAGE */}

        <TemplateCard
          selected={selectedTemplate === "collage"}
          onPress={() => setSelectedTemplate("collage")}
          name="Memory Collage"
          description="Perfect for trips and multiple photos"
          preview={
            <TicketTemplate
              template="collage"
              photos={photos}
              title={params.title}
              location={params.location}
              date={params.date}
            />
          }
        />

        {/* EVENT */}

        <TemplateCard
          selected={selectedTemplate === "event"}
          onPress={() => setSelectedTemplate("event")}
          name="Event Ticket"
          description="Bold design for concerts and events"
          preview={
            <TicketTemplate
              template="event"
              photos={photos}
              title={params.title}
              location={params.location}
              date={params.date}
              time={params.time}
            />
          }
        />

        {/* =====================================
            CUSTOM TEMPLATES
        ===================================== */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>My Templates</Text>

            <Text style={[styles.sectionSubtitle, { color: theme.textMuted }]}>Create your own design</Text>
          </View>

          <Ionicons name="color-palette-outline" size={20} color={theme.primary} />
        </View>

        {customTemplates.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.myTemplatesRow}
          >
            {customTemplates.map((template) => {
              const isSelected =
                selectedTemplate === "custom" &&
                selectedCustomTemplate?.id === template.id;

              return (
                <Pressable
                  key={template.id}
                  style={[
                    styles.customTemplateCard,
                    { backgroundColor: theme.card, borderColor: theme.border },
                    isSelected && { borderColor: theme.primary, backgroundColor: theme.primaryLight },
                  ]}
                  onPress={() => {
                    setSelectedCustomTemplate(template);
                    setSelectedTemplate("custom");
                  }}
                >
                  {/* TEMPLATE PREVIEW */}

                  <View
                    style={[
                      styles.customTemplatePreview,
                      {
                        backgroundColor:
                          template.background?.color || "#FFFFFF",
                        borderColor: template.accentColor || "#6C63FF",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.customTemplatePreviewTitle,
                        {
                          color: template.accentColor || "#6C63FF",
                        },
                      ]}
                    >
                      MEMORY
                    </Text>

                    <View
                      style={[
                        styles.customTemplatePhoto,
                        {
                          borderColor: template.accentColor || "#6C63FF",
                        },
                      ]}
                    />

                    <View
                      style={[
                        styles.customTemplateLine,
                        {
                          backgroundColor: template.accentColor || "#6C63FF",
                        },
                      ]}
                    />
                  </View>

                  {/* NAME + RADIO */}

                  <View style={styles.customTemplateBottom}>
                    <View style={styles.customTemplateNameContainer}>
                      <Text style={[styles.customTemplateName, { color: theme.text }]} numberOfLines={1}>
                        {template.name}
                      </Text>

                      <Text style={[styles.customTemplateLabel, { color: theme.textMuted }]}>
                        Custom template
                      </Text>
                    </View>

                    {/* RADIO */}

                    <View
                      style={[styles.radio, { borderColor: theme.border }, isSelected && { borderColor: theme.primary }]}
                    >
                      {isSelected && (
                        <View style={[styles.radioDot, { backgroundColor: theme.primary }]}>
                          <Ionicons
                            name="checkmark"
                            size={11}
                            color="#FFFFFF"
                          />
                        </View>
                      )}
                    </View>
                  </View>

                  {/* DELETE BUTTON */}

                  <Pressable
                    style={styles.deleteTemplateButton}
                    onPress={(event) => {
                      event.stopPropagation();
                      handleDeleteCustomTemplate(template.id);
                    }}
                  >
                    <Ionicons name="trash-outline" size={16} color="#FF4D4D" />

                    <Text style={styles.deleteTemplateText}>Delete</Text>
                  </Pressable>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        <Pressable style={[styles.createCard, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={handleCustomTemplate}>
          <View style={[styles.createIcon, { backgroundColor: theme.primaryLight }]}>
            <Ionicons name="add" size={28} color={theme.primary} />
          </View>

          <View style={styles.createContent}>
            <Text style={[styles.createTitle, { color: theme.text }]}>Create Custom Template</Text>

            <Text style={[styles.createDescription, { color: theme.textMuted }]}>
              Choose colors, layout, fonts and more
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={22} color={theme.icon} />
        </Pressable>

        {/* =====================================
            AI TEMPLATES
        ===================================== */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>AI Templates</Text>

            <Text style={[styles.sectionSubtitle, { color: theme.textMuted }]}>
              Let AI design your ticket
            </Text>
          </View>

          <View style={[styles.aiBadge, { backgroundColor: theme.primary }]}>
            <Text style={styles.aiBadgeText}>AI</Text>
          </View>
        </View>

        <Pressable style={[styles.aiCard, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={handleAITemplate}>
          <View style={[styles.aiIcon, { backgroundColor: theme.primary }]}>
            <Ionicons name="sparkles" size={28} color="#FFFFFF" />
          </View>

          <View style={styles.aiContent}>
            <Text style={[styles.aiTitle, { color: theme.text }]}>Generate with AI</Text>

            <Text style={[styles.aiDescription, { color: theme.textMuted }]}>
              Create a unique ticket based on your memory, photos and mood.
            </Text>

            <View style={styles.aiFeatures}>
              <View style={styles.aiFeature}>
                <Ionicons name="color-wand-outline" size={14} color={theme.primary} />
                <Text style={[styles.aiFeatureText, { color: theme.textMuted }]}>Smart design</Text>
              </View>

              <View style={styles.aiFeature}>
                <Ionicons name="images-outline" size={14} color={theme.primary} />
                <Text style={[styles.aiFeatureText, { color: theme.textMuted }]}>Photo layout</Text>
              </View>
            </View>
          </View>

          <Ionicons name="chevron-forward" size={22} color={theme.icon} />
        </Pressable>

        {/* CONTINUE */}

        <Pressable style={[styles.continueButton, { backgroundColor: theme.primary }]} onPress={handleContinue}>
          <Text style={styles.continueText}>Customize Ticket</Text>

          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
        </Pressable>
      </ScrollView>
    </View>
  );
}

/* =========================================
   TEMPLATE CARD
========================================= */

function TemplateCard({
  selected,
  onPress,
  name,
  description,
  preview,
}: {
  selected: boolean;
  onPress: () => void;
  name: string;
  description: string;
  preview: React.ReactNode;
}) {
  const { theme } = useTheme();

  return (
    <Pressable
      style={[
        styles.templateCard,
        { backgroundColor: theme.card, borderColor: theme.border },
        selected && { borderColor: theme.primary, borderWidth: 2 },
      ]}
      onPress={onPress}
    >
      <View style={styles.templatePreview}>{preview}</View>

      <View style={styles.templateInfo}>
        <View style={styles.templateTextContainer}>
          <Text style={[styles.templateName, { color: theme.text }]}>{name}</Text>

          <Text style={[styles.templateDescription, { color: theme.textMuted }]}>{description}</Text>
        </View>

        <View style={[styles.radio, { borderColor: theme.border }, selected && { borderColor: theme.primary }]}>
          {selected && <View style={[styles.radioDot, { backgroundColor: theme.primary }]} />}
        </View>
      </View>
    </Pressable>
  );
}

/* =========================================
   STYLES
========================================= */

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
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

  headerPlaceholder: {
    width: 40,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 50,
  },

  progress: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  completedStep: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#6C63FF",
    alignItems: "center",
    justifyContent: "center",
  },

  activeStep: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#6C63FF",
    alignItems: "center",
    justifyContent: "center",
  },

  activeStepText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  activeLine: {
    height: 2,
    width: 55,
    backgroundColor: "#6C63FF",
  },

  progressStep: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },

  stepText: {
    textAlign: "center",
    marginTop: 10,
    color: "#777777",
    fontSize: 13,
  },

  title: {
    marginTop: 25,
    fontSize: 27,
    fontWeight: "700",
    color: "#222222",
  },

  subtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    color: "#777777",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 28,
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#222222",
  },

  sectionSubtitle: {
    marginTop: 3,
    fontSize: 12,
    color: "#888888",
  },

  templateCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    marginBottom: 18,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
  },

  templateSelected: {
    borderColor: "#6C63FF",
  },

  templatePreview: {
    height: 260,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EEEEF5",
  },

  templateInfo: {
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  templateTextContainer: {
    flex: 1,
    paddingRight: 10,
  },

  templateName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#222222",
  },

  templateDescription: {
    marginTop: 4,
    fontSize: 12,
    color: "#888888",
  },

  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#CCCCCC",
    alignItems: "center",
    justifyContent: "center",
  },

  radioSelected: {
    borderColor: "#6C63FF",
  },

  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#6C63FF",
  },

  createCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4E2F0",
  },

  createIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#EEECFF",
    alignItems: "center",
    justifyContent: "center",
  },

  createContent: {
    flex: 1,
    marginLeft: 14,
  },

  createTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222222",
  },

  createDescription: {
    marginTop: 4,
    fontSize: 12,
    color: "#888888",
  },

  myTemplatesRow: {
    gap: 12,
    paddingBottom: 5,
  },

  customTemplateCard: {
    width: 170,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },

  customTemplateCardSelected: {
    borderColor: "#6C63FF",
    backgroundColor: "#F8F7FF",
  },

  customTemplatePreview: {
    height: 170,
    borderRadius: 12,
    borderWidth: 2,
    padding: 12,
    alignItems: "center",
  },

  customTemplatePreviewTitle: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  customTemplatePhoto: {
    width: "100%",
    height: 85,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 10,
  },

  customTemplateLine: {
    width: "80%",
    height: 2,
    marginTop: 12,
  },

  customTemplateBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },

  customTemplateNameContainer: {
    flex: 1,
    marginRight: 8,
  },

  customTemplateName: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: "700",
    color: "#333333",
  },

  customTemplateLabel: {
    fontSize: 10,
    color: "#999999",
    marginTop: 2,
  },

  deleteTemplateButton: {
    marginTop: 8,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#FFF1F1",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  deleteTemplateText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#FF4D4D",
  },

  aiCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDD9FF",
  },

  aiIcon: {
    width: 54,
    height: 54,
    borderRadius: 17,
    backgroundColor: "#6C63FF",
    alignItems: "center",
    justifyContent: "center",
  },

  aiContent: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },

  aiTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#222222",
  },

  aiDescription: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
    color: "#777777",
  },

  aiBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: "#EEECFF",
  },

  aiBadgeText: {
    color: "#6C63FF",
    fontSize: 11,
    fontWeight: "800",
  },

  aiFeatures: {
    flexDirection: "row",
    marginTop: 9,
    gap: 12,
  },

  aiFeature: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  aiFeatureText: {
    fontSize: 10,
    color: "#777777",
  },

  continueButton: {
    marginTop: 30,
    height: 55,
    borderRadius: 16,
    backgroundColor: "#6C63FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  continueText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
