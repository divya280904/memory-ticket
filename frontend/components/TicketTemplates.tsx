import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export type TicketTemplateType = "classic" | "collage" | "event" | "custom";

export type CustomTemplate = {
  id: string;
  name: string;
  type: "custom";

  background: {
    type: "solid";
    color: string;
  };

  accentColor: string;

  layout: {
    photoPosition: "top" | "center" | "grid";
  };

  elements: {
    date: boolean;
    location: boolean;
    story: boolean;
    barcode: boolean;
  };

  createdAt?: string;
};

type TicketTemplateProps = {
  template: TicketTemplateType;

  photos?: string[];
  title?: string;
  location?: string;
  date?: string;
  time?: string;
  story?: string;

  color?: string;

  customTemplate?: CustomTemplate | null;
};

export default function TicketTemplate({
  template,
  photos = [],
  title,
  location,
  date,
  time,
  story,
  color,
  customTemplate,
}: TicketTemplateProps) {
  switch (template) {
    case "classic":
      return (
        <ClassicTicket
          photos={photos}
          title={title}
          location={location}
          date={date}
          time={time}
          story={story}
          color={color}
        />
      );

    case "collage":
      return (
        <CollageTicket
          photos={photos}
          title={title}
          location={location}
          date={date}
          time={time}
          story={story}
          color={color}
        />
      );

    case "event":
      return (
        <EventTicket
          photos={photos}
          title={title}
          location={location}
          date={date}
          time={time}
          story={story}
          color={color}
        />
      );

    case "custom":
      return (
        <CustomTicket
          template={customTemplate}
          photos={photos}
          title={title}
          location={location}
          date={date}
          time={time}
          story={story}
        />
      );

    default:
      return null;
  }
}

/* =====================================================
   CLASSIC TICKET
===================================================== */

function ClassicTicket({
  photos,
  title,
  location,
  date,
  time,
  story,
  color,
}: {
  photos: string[];
  title?: string;
  location?: string;
  date?: string;
  time?: string;
  story?: string;
  color?: string;
}) {
  const photo = photos[0];

  return (
    <View
      style={[
        styles.classicTicket,
        {
          backgroundColor: color || "#FFFFFF",
        },
      ]}
    >
      <Text style={styles.classicSmall}>MEMORY PASS</Text>

      <Text style={styles.classicTitle}>{title || "Your Memory"}</Text>

      {photo ? (
        <Image source={{ uri: photo }} style={styles.classicImage} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons name="image-outline" size={30} color="#999999" />
        </View>
      )}

      {story ? (
        <Text style={styles.classicStory} numberOfLines={2}>
          "{story}"
        </Text>
      ) : null}

      <View style={styles.classicDivider} />

      <View style={styles.classicDetails}>
        <View style={styles.detailBlock}>
          <Text style={styles.detailLabel}>LOCATION</Text>

          <Text style={styles.detailValue} numberOfLines={1}>
            {location || "Your place"}
          </Text>
        </View>

        <View style={styles.detailBlock}>
          <Text style={styles.detailLabel}>DATE</Text>

          <Text style={styles.detailValue}>{date || "Your date"}</Text>

          {time ? <Text style={styles.detailTime}>{time}</Text> : null}
        </View>
      </View>

      <Barcode />

      <Text style={styles.ticketNumber}>MT-2026-001</Text>
    </View>
  );
}

/* =====================================================
   COLLAGE TICKET
===================================================== */

function CollageTicket({
  photos,
  title,
  location,
  date,
  time,
  story,
  color,
}: {
  photos: string[];
  title?: string;
  location?: string;
  date?: string;
  time?: string;
  story?: string;
  color?: string;
}) {
  const displayPhotos = photos.slice(0, 4);

  return (
    <View
      style={[
        styles.collageTicket,
        {
          backgroundColor: color || "#FFFFFF",
        },
      ]}
    >
      <View style={styles.collageHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.collageSmall}>MEMORY COLLECTION</Text>

          <Text style={styles.collageTitle} numberOfLines={2}>
            {title || "YOUR MEMORY"}
          </Text>
        </View>

        <Text style={styles.collageNumber}>01</Text>
      </View>

      <View style={styles.collageGrid}>
        {displayPhotos.length === 0 ? (
          <View style={styles.collagePlaceholder}>
            <Ionicons name="images-outline" size={35} color="#777777" />
          </View>
        ) : displayPhotos.length === 1 ? (
          <Image
            source={{ uri: displayPhotos[0] }}
            style={styles.collageSingleImage}
          />
        ) : (
          <>
            <Image
              source={{ uri: displayPhotos[0] }}
              style={styles.collageLargeImage}
            />

            {displayPhotos.slice(1, 4).map((photo, index) => (
              <Image
                key={`${photo}-${index}`}
                source={{ uri: photo }}
                style={styles.collageSmallImage}
              />
            ))}
          </>
        )}
      </View>

      <View style={styles.collageInfo}>
        <View style={styles.collageInfoItem}>
          <Text style={styles.collageLabel}>DATE</Text>

          <Text style={styles.collageDate}>{date || "YOUR DATE"}</Text>

          {time ? <Text style={styles.collageTime}>{time}</Text> : null}
        </View>

        <View style={styles.collageVerticalLine} />

        <View style={styles.collageMemoryContainer}>
          <Text style={styles.collageLabel}>MEMORY</Text>

          <Text style={styles.collageMemory} numberOfLines={2}>
            {story || "A moment worth keeping"}
          </Text>
        </View>
      </View>

      <View style={styles.collageBottom}>
        <Text style={styles.collageBottomText} numberOfLines={1}>
          {location || "YOUR PLACE"}
        </Text>

        <Text style={styles.collageBottomText}>KEEP THIS MEMORY</Text>
      </View>
    </View>
  );
}

/* =====================================================
   EVENT TICKET
===================================================== */

function EventTicket({
  photos,
  title,
  location,
  date,
  time,
  story,
  color,
}: {
  photos: string[];
  title?: string;
  location?: string;
  date?: string;
  time?: string;
  story?: string;
  color?: string;
}) {
  const photo = photos[0];

  return (
    <View
      style={[
        styles.eventTicket,
        {
          backgroundColor: color || "#FFFFFF",
        },
      ]}
    >
      <View style={styles.eventTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eventSmall}>ADMIT ONE</Text>

          <Text style={styles.eventTitle} numberOfLines={2}>
            {title || "SPECIAL MOMENT"}
          </Text>
        </View>

        <Text style={styles.eventNumber}>001</Text>
      </View>

      {photo ? (
        <Image source={{ uri: photo }} style={styles.eventImage} />
      ) : (
        <View style={styles.eventImagePlaceholder}>
          <Ionicons name="image-outline" size={35} color="#777777" />
        </View>
      )}

      {story ? (
        <Text style={styles.eventStory} numberOfLines={3}>
          {story}
        </Text>
      ) : null}

      <View style={styles.eventDetails}>
        <View style={styles.eventDetail}>
          <Text style={styles.eventLabel}>DATE</Text>

          <Text style={styles.eventValue}>{date || "—"}</Text>

          {time ? <Text style={styles.eventTime}>{time}</Text> : null}
        </View>

        <View style={styles.eventDetail}>
          <Text style={styles.eventLabel}>VENUE</Text>

          <Text style={styles.eventValue} numberOfLines={1}>
            {location || "YOUR PLACE"}
          </Text>
        </View>
      </View>

      <View style={styles.eventBottom}>
        <Text style={styles.eventAdmit}>MEMORY PASS</Text>

        <Barcode />
      </View>
    </View>
  );
}

/* =====================================================
   CUSTOM TICKET
===================================================== */

function CustomTicket({
  template,
  photos,
  title,
  location,
  date,
  time,
  story,
}: {
  template: CustomTemplate | null | undefined;
  photos: string[];
  title?: string;
  location?: string;
  date?: string;
  time?: string;
  story?: string;
}) {
  if (!template) {
    return (
      <View style={styles.customTicket}>
        <Text style={{ color: "#111" }}>Custom template not found</Text>
      </View>
    );
  }

  const backgroundColor = template.background?.color || "#FFFFFF";

  const accentColor = template.accentColor || "#6C63FF";

  const photoPosition = template.layout?.photoPosition || "top";

  const showDate = template.elements?.date ?? true;

  const showLocation = template.elements?.location ?? true;

  const showStory = template.elements?.story ?? true;

  const showBarcode = template.elements?.barcode ?? true;

  const photo = photos?.[0];

  const isDark =
    backgroundColor.toUpperCase() === "#111111" ||
    backgroundColor.toUpperCase() === "#000000";

  const textColor = isDark ? "#FFFFFF" : "#111111";
  const secondaryTextColor = isDark ? "#DDDDDD" : "#555555";

  const renderPhoto = () => {
    if (photo) {
      return (
        <Image
          source={{ uri: photo }}
          style={styles.customTicketImage}
          resizeMode="cover"
        />
      );
    }

    return (
      <View
        style={[
          styles.customTicketImagePlaceholder,
          {
            borderColor: accentColor,
          },
        ]}
      >
        <Ionicons name="image-outline" size={40} color={accentColor} />

        <Text
          style={{
            marginTop: 6,
            color: accentColor,
            fontSize: 12,
          }}
        >
          Add a photo
        </Text>
      </View>
    );
  };

  const renderStory = () => {
    if (!showStory) return null;

    return (
      <Text
        style={[
          styles.customTicketStory,
          {
            color: secondaryTextColor,
          },
        ]}
        numberOfLines={3}
      >
        "{story || "A moment worth remembering."}"
      </Text>
    );
  };

  const renderDetails = () => {
    if (!showDate && !showLocation) {
      return null;
    }

    return (
      <View style={styles.customTicketDetails}>
        {showLocation && (
          <View style={styles.customTicketDetail}>
            <Text style={[styles.customTicketLabel, { color: accentColor }]}>
              LOCATION
            </Text>

            <Text
              style={[styles.customTicketValue, { color: textColor }]}
              numberOfLines={2}
            >
              {location || "Your Place"}
            </Text>
          </View>
        )}

        {showDate && (
          <View style={styles.customTicketDetail}>
            <Text style={[styles.customTicketLabel, { color: accentColor }]}>
              DATE
            </Text>

            <Text style={[styles.customTicketValue, { color: textColor }]}>
              {date || "Your Date"}
            </Text>

            {time ? (
              <Text
                style={[styles.customTicketTime, { color: secondaryTextColor }]}
              >
                {time}
              </Text>
            ) : null}
          </View>
        )}
      </View>
    );
  };

  const renderBarcode = () => {
    if (!showBarcode) return null;

    const bars = [2, 4, 1, 3, 5, 2, 1, 4, 2, 5, 1, 3, 2, 4, 1];

    return (
      <View style={styles.customTicketBarcode}>
        {bars.map((width, index) => (
          <View
            key={index}
            style={{
              width,
              height: 35,
              backgroundColor: textColor,
              marginHorizontal: 1,
            }}
          />
        ))}
      </View>
    );
  };

  /*
   * TOP PHOTO
   */
  if (photoPosition === "top") {
    return (
      <View
        style={[
          styles.customTicket,
          {
            backgroundColor,
            borderColor: accentColor,
          },
        ]}
      >
        <Text style={[styles.customTicketBrand, { color: accentColor }]}>
          MEMORY TICKET
        </Text>

        <Text
          style={[styles.customTicketTitle, { color: textColor }]}
          numberOfLines={2}
        >
          {title || "Your Memory"}
        </Text>

        {renderPhoto()}

        {renderStory()}

        <View
          style={[styles.customTicketDivider, { backgroundColor: accentColor }]}
        />

        {renderDetails()}

        {renderBarcode()}

        <Text style={[styles.customTicketFooter, { color: accentColor }]}>
          KEEP THIS MEMORY
        </Text>
      </View>
    );
  }

  /*
   * CENTER PHOTO
   */
  if (photoPosition === "center") {
    return (
      <View
        style={[
          styles.customTicket,
          {
            backgroundColor,
            borderColor: accentColor,
          },
        ]}
      >
        <Text style={[styles.customTicketBrand, { color: accentColor }]}>
          MEMORY TICKET
        </Text>

        <Text
          style={[
            styles.customTicketTitle,
            { color: textColor },
            { textAlign: "center" },
          ]}
        >
          {title || "Your Memory"}
        </Text>

        {renderPhoto()}

        {renderStory()}

        <View
          style={[styles.customTicketDivider, { backgroundColor: accentColor }]}
        />

        {renderDetails()}

        {renderBarcode()}

        <Text style={[styles.customTicketFooter, { color: accentColor }]}>
          KEEP THIS MEMORY
        </Text>
      </View>
    );
  }

  /*
   * GRID PHOTO
   */
  return (
    <View
      style={[
        styles.customTicket,
        {
          backgroundColor,
          borderColor: accentColor,
        },
      ]}
    >
      <Text style={[styles.customTicketBrand, { color: accentColor }]}>
        MEMORY COLLECTION
      </Text>

      <Text style={[styles.customTicketTitle, { color: textColor }]}>
        {title || "Your Memory"}
      </Text>

      <View style={styles.customTicketGrid}>
        {photos.length === 0 ? (
          <View
            style={[
              styles.customTicketImagePlaceholder,
              {
                borderColor: accentColor,
              },
            ]}
          >
            <Ionicons name="images-outline" size={40} color={accentColor} />
          </View>
        ) : (
          photos
            .slice(0, 4)
            .map((item, index) => (
              <Image
                key={`${item}-${index}`}
                source={{ uri: item }}
                resizeMode="cover"
                style={[
                  styles.customTicketGridImage,
                  index === 0 && styles.customTicketGridLargeImage,
                ]}
              />
            ))
        )}
      </View>

      {renderStory()}

      <View
        style={[styles.customTicketDivider, { backgroundColor: accentColor }]}
      />

      {renderDetails()}

      {renderBarcode()}

      <Text style={[styles.customTicketFooter, { color: accentColor }]}>
        KEEP THIS MEMORY
      </Text>
    </View>
  );
}

/* =====================================================
   BARCODE
===================================================== */

function Barcode() {
  const bars = [2, 4, 1, 3, 5, 2, 1, 4, 2, 5, 1, 3, 2, 4, 1];

  return (
    <View style={styles.barcode}>
      {bars.map((width, index) => (
        <View
          key={index}
          style={[
            styles.barcodeBar,
            {
              width,
            },
          ]}
        />
      ))}
    </View>
  );
}

/* =====================================================
   STYLES
===================================================== */

const styles = StyleSheet.create({
  /* ---------- COMMON ---------- */

  imagePlaceholder: {
    height: 150,
    width: "100%",
    borderRadius: 12,
    backgroundColor: "#F1F1F1",
    justifyContent: "center",
    alignItems: "center",
  },

  barcode: {
    height: 36,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    marginTop: 18,
  },

  barcodeBar: {
    height: 32,
    backgroundColor: "#111111",
  },

  /* ---------- CLASSIC ---------- */

  classicTicket: {
    width: "100%",
    minHeight: 430,
    borderRadius: 18,
    padding: 20,
    overflow: "hidden",
  },

  classicSmall: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
    color: "#777777",
  },

  classicTitle: {
    marginTop: 7,
    fontSize: 24,
    fontWeight: "800",
    color: "#111111",
  },

  classicImage: {
    width: "100%",
    height: 150,
    borderRadius: 12,
    marginTop: 15,
  },

  classicStory: {
    marginTop: 12,
    fontSize: 13,
    lineHeight: 19,
    color: "#555555",
  },

  classicDivider: {
    height: 1,
    backgroundColor: "#DDDDDD",
    marginVertical: 15,
  },

  classicDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 20,
  },

  detailBlock: {
    flex: 1,
  },

  detailLabel: {
    fontSize: 8,
    fontWeight: "800",
    color: "#999999",
    letterSpacing: 1,
  },

  detailValue: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "700",
    color: "#222222",
  },

  detailTime: {
    marginTop: 2,
    fontSize: 10,
    color: "#777777",
  },

  ticketNumber: {
    textAlign: "center",
    marginTop: 4,
    fontSize: 8,
    color: "#888888",
    letterSpacing: 1,
  },

  /* ---------- COLLAGE ---------- */

  collageTicket: {
    width: "100%",
    minHeight: 450,
    borderRadius: 18,
    padding: 18,
    overflow: "hidden",
  },

  collageHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  collageSmall: {
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.5,
    color: "#777777",
  },

  collageTitle: {
    marginTop: 5,
    fontSize: 22,
    fontWeight: "800",
    color: "#111111",
  },

  collageNumber: {
    fontSize: 28,
    fontWeight: "900",
    color: "#222222",
  },

  collageGrid: {
    height: 210,
    marginTop: 15,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },

  collagePlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
    backgroundColor: "#EEEEEE",
    justifyContent: "center",
    alignItems: "center",
  },

  collageSingleImage: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
  },

  collageLargeImage: {
    width: "64%",
    height: "100%",
    borderRadius: 10,
  },

  collageSmallImage: {
    width: "34%",
    height: "31.5%",
    borderRadius: 8,
  },

  collageInfo: {
    flexDirection: "row",
    marginTop: 15,
  },

  collageInfoItem: {
    width: "35%",
  },

  collageVerticalLine: {
    width: 1,
    backgroundColor: "#CCCCCC",
    marginHorizontal: 12,
  },

  collageMemoryContainer: {
    flex: 1,
  },

  collageLabel: {
    fontSize: 8,
    fontWeight: "800",
    color: "#888888",
    letterSpacing: 1,
  },

  collageDate: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "700",
    color: "#222222",
  },

  collageTime: {
    marginTop: 2,
    fontSize: 10,
    color: "#777777",
  },

  collageMemory: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 15,
    color: "#444444",
  },

  collageBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#DDDDDD",
    marginTop: 15,
    paddingTop: 12,
  },

  collageBottomText: {
    maxWidth: "48%",
    fontSize: 8,
    fontWeight: "800",
    color: "#777777",
    letterSpacing: 0.7,
  },

  /* ---------- EVENT ---------- */

  eventTicket: {
    width: "100%",
    minHeight: 460,
    borderRadius: 18,
    padding: 18,
    overflow: "hidden",
  },

  eventTop: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  eventSmall: {
    fontSize: 9,
    fontWeight: "900",
    color: "#777777",
    letterSpacing: 2,
  },

  eventTitle: {
    marginTop: 5,
    fontSize: 23,
    fontWeight: "900",
    color: "#111111",
  },

  eventNumber: {
    fontSize: 26,
    fontWeight: "900",
    color: "#222222",
  },

  eventImage: {
    width: "100%",
    height: 175,
    borderRadius: 12,
    marginTop: 15,
  },

  eventImagePlaceholder: {
    width: "100%",
    height: 175,
    borderRadius: 12,
    backgroundColor: "#EEEEEE",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
  },

  eventStory: {
    marginTop: 12,
    fontSize: 12,
    lineHeight: 18,
    color: "#555555",
  },

  eventDetails: {
    flexDirection: "row",
    gap: 20,
    marginTop: 15,
  },

  eventDetail: {
    flex: 1,
  },

  eventLabel: {
    fontSize: 8,
    fontWeight: "800",
    color: "#888888",
    letterSpacing: 1,
  },

  eventValue: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "700",
    color: "#222222",
  },

  eventTime: {
    marginTop: 2,
    fontSize: 10,
    color: "#777777",
  },

  eventBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#DDDDDD",
    marginTop: 15,
    paddingTop: 8,
  },

  eventAdmit: {
    fontSize: 8,
    fontWeight: "900",
    color: "#555555",
    letterSpacing: 1,
  },

  /* ---------- CUSTOM ---------- */

  customTicket: {
    width: 340,
    minHeight: 480,
    borderWidth: 2,
    borderRadius: 18,
    padding: 20,
    overflow: "hidden",
  },

  customTicketBrand: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 8,
  },

  customTicketTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 14,
  },

  customTicketImage: {
    width: "100%",
    height: 190,
    borderRadius: 14,
    marginBottom: 14,
  },

  customTicketImagePlaceholder: {
    width: "100%",
    height: 190,
    borderWidth: 2,
    borderStyle: "dashed",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  customTicketStory: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },

  customTicketDivider: {
    width: "100%",
    height: 1,
    marginVertical: 14,
  },

  customTicketDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  customTicketDetail: {
    flex: 1,
  },

  customTicketLabel: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 4,
  },

  customTicketValue: {
    fontSize: 12,
    fontWeight: "600",
  },

  customTicketTime: {
    fontSize: 11,
    marginTop: 2,
  },

  customTicketBarcode: {
    height: 35,
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "center",
    marginVertical: 12,
  },

  customTicketFooter: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    textAlign: "center",
    marginTop: 6,
  },

  customTicketGrid: {
    width: "100%",
    height: 210,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginBottom: 14,
  },

  customTicketGridImage: {
    width: "32%",
    height: 100,
    borderRadius: 8,
  },

  customTicketGridLargeImage: {
    width: "66%",
    height: 204,
  },

  customCenteredTicket: {
    alignItems: "center",
  },

  customBrand: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },

  customTitle: {
    marginTop: 8,
    fontSize: 25,
    fontWeight: "800",
  },

  customCenteredTitle: {
    textAlign: "center",
  },

  customImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginTop: 15,
  },

  customImagePlaceholder: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 12,
  },

  centerPhotoContainer: {
    width: "100%",
    alignItems: "center",
  },

  customDivider: {
    height: 2,
    width: "100%",
    marginVertical: 15,
  },

  customLabel: {
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1,
  },

  customValue: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: "700",
  },

  customTime: {
    marginTop: 2,
    fontSize: 11,
  },

  customGridHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  customGridNumber: {
    fontSize: 24,
    fontWeight: "800",
  },

  customGrid: {
    width: "100%",
    height: 210,
    marginTop: 15,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },

  customGridImage: {
    width: "31%",
    height: 100,
    borderRadius: 8,
  },

  customGridLargeImage: {
    width: "64%",
    height: 205,
  },

  customGridPlaceholder: {
    width: "100%",
    height: 205,
    borderWidth: 1,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
});
