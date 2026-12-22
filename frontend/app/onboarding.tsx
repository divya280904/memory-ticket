import { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Pressable,
} from "react-native";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

const onboardingData = [
  {
    emoji: "📸",
    title: "Capture Your Moments",
    description:
      "Save the moments that matter to you and turn them into beautiful memories.",
  },
  {
    emoji: "🎟️",
    title: "Create Memory Tickets",
    description:
      "Give every special moment its own ticket with photos, stories, places and emotions.",
  },
  {
    emoji: "❤️",
    title: "Relive Your Memories",
    description:
      "Come back anytime and relive the people, places and moments that made you smile.",
  },
];

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const scrollViewRef = useRef<ScrollView>(null);

  const handleScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;

    const index = Math.round(offsetX / width);

    setCurrentIndex(index);
  };

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      scrollViewRef.current?.scrollTo({
        x: width * (currentIndex + 1),
        animated: true,
      });
    } else {
      router.replace("/login");
    }
  };

  const handleSkip = () => {
    router.replace("/login");
  };

  return (
    <View style={styles.container}>
      <Pressable style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {onboardingData.map((item, index) => (
          <View style={styles.slide} key={index}>
            <View style={styles.imageContainer}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </View>

            <Text style={styles.title}>{item.title}</Text>

            <Text style={styles.description}>
              {item.description}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.bottomContainer}>
        <View style={styles.pagination}>
          {onboardingData.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                currentIndex === index && styles.activeDot,
              ]}
            />
          ))}
        </View>

        <Pressable style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>
            {currentIndex === onboardingData.length - 1
              ? "Get Started"
              : "Next"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FC",
  },

  skipButton: {
    position: "absolute",
    top: 55,
    right: 24,
    zIndex: 10,
    padding: 8,
  },

  skipText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#666666",
  },

  slide: {
    width,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 70,
  },

  imageContainer: {
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "#E9E7FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 50,
  },

  emoji: {
    fontSize: 90,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#222222",
    textAlign: "center",
  },

  description: {
    marginTop: 16,
    fontSize: 16,
    lineHeight: 25,
    color: "#707070",
    textAlign: "center",
    maxWidth: 330,
  },

  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#D0D0D0",
    marginHorizontal: 5,
  },

  activeDot: {
    width: 24,
    backgroundColor: "#6C63FF",
  },

  button: {
    height: 54,
    borderRadius: 16,
    backgroundColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
});