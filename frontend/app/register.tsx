import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth } from "../utils/firebase";

const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters"),

    email: z
      .string()
      .email("Please enter a valid email address"),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /[A-Z]/,
        "Password must contain an uppercase letter",
      )
      .regex(
        /[0-9]/,
        "Password must contain a number",
      ),

    confirmPassword: z.string(),

    terms: z.boolean().refine((value) => value === true, {
      message: "You must accept the Terms & Conditions",
    }),

    robot: z.boolean().refine((value) => value === true, {
      message: "Please confirm that you are not a robot",
    }),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    },
  );

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
      robot: false,
    },
  });

  const password = watch("password");

  const getPasswordStrength = (): {
    label: string;
    width: `${number}%`;
  } => {
    if (!password) {
      return {
        label: "",
        width: "0%",
      };
    }

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) {
      return {
        label: "Weak",
        width: "25%",
      };
    }

    if (score === 2) {
      return {
        label: "Medium",
        width: "50%",
      };
    }

    if (score === 3) {
      return {
        label: "Good",
        width: "75%",
      };
    }

    return {
      label: "Strong",
      width: "100%",
    };
  };

  const passwordStrength = getPasswordStrength();

  /* =====================================================
     FIREBASE REGISTRATION
  ===================================================== */

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setLoading(true);

      const cleanName = data.name.trim();
      const cleanEmail =
        data.email.trim().toLowerCase();

      console.log("Creating Firebase account...");

      // 1. Create Firebase account
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          data.password,
        );

      const user = userCredential.user;

      console.log(
        "Firebase user created:",
        user.uid,
      );

      // 2. Save user's name in Firebase
      await updateProfile(user, {
        displayName: cleanName,
      });

      // 3. Get Firebase ID token
      const token = await user.getIdToken(true);

      console.log(
        "Firebase token received:",
        !!token,
      );

      // 4. Store token locally
      await AsyncStorage.setItem(
        "@memory_ticket_token",
        token,
      );

      // 5. Store basic user information
      await AsyncStorage.setItem(
        "@memory_ticket_user",
        JSON.stringify({
          uid: user.uid,
          email: user.email,
          name: cleanName,
        }),
      );

      console.log("Registration completed successfully");

      Alert.alert(
        "Account Created 🎉",
        "Your account has been created successfully.",
        [
          {
            text: "Continue",
            onPress: () => {
              router.replace("/(tabs)");
            },
          },
        ],
      );
    } catch (error: any) {
      console.error(
        "Firebase registration error:",
        error,
      );

      let message =
        "Unable to create account. Please try again.";

      switch (error?.code) {
        case "auth/email-already-in-use":
          message =
            "An account already exists with this email.";
          break;

        case "auth/invalid-email":
          message =
            "Please enter a valid email address.";
          break;

        case "auth/weak-password":
          message =
            "Password is too weak. Please use a stronger password.";
          break;

        case "auth/network-request-failed":
          message =
            "Network error. Please check your internet connection.";
          break;

        case "auth/operation-not-allowed":
          message =
            "Email/password authentication is not enabled in Firebase.";
          break;

        default:
          message =
            error?.message ||
            "Something went wrong.";
      }

      Alert.alert(
        "Registration Failed",
        message,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back Button */}

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color="#222222"
          />
        </Pressable>

        {/* Header */}

        <View style={styles.header}>
          <Text style={styles.logo}>🎟️</Text>

          <Text style={styles.title}>
            Create Account
          </Text>

          <Text style={styles.subtitle}>
            Start preserving your special moments
          </Text>
        </View>

        {/* Name */}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Full Name
          </Text>

          <View
            style={[
              styles.inputContainer,
              errors.name &&
                styles.inputError,
            ]}
          >
            <Ionicons
              name="person-outline"
              size={20}
              color="#777777"
            />

            <Controller
              control={control}
              name="name"
              render={({
                field: {
                  onChange,
                  value,
                },
              }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Enter your name"
                  placeholderTextColor="#999999"
                  value={value}
                  onChangeText={onChange}
                  autoCapitalize="words"
                />
              )}
            />
          </View>

          {errors.name && (
            <Text style={styles.errorText}>
              {errors.name.message}
            </Text>
          )}
        </View>

        {/* Email */}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Email
          </Text>

          <View
            style={[
              styles.inputContainer,
              errors.email &&
                styles.inputError,
            ]}
          >
            <Ionicons
              name="mail-outline"
              size={20}
              color="#777777"
            />

            <Controller
              control={control}
              name="email"
              render={({
                field: {
                  onChange,
                  value,
                },
              }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#999999"
                  value={value}
                  onChangeText={onChange}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              )}
            />
          </View>

          {errors.email && (
            <Text style={styles.errorText}>
              {errors.email.message}
            </Text>
          )}
        </View>

        {/* Password */}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Password
          </Text>

          <View
            style={[
              styles.inputContainer,
              errors.password &&
                styles.inputError,
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color="#777777"
            />

            <Controller
              control={control}
              name="password"
              render={({
                field: {
                  onChange,
                  value,
                },
              }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Create a password"
                  placeholderTextColor="#999999"
                  value={value}
                  onChangeText={onChange}
                  secureTextEntry={
                    !showPassword
                  }
                  autoCapitalize="none"
                />
              )}
            />

            <Pressable
              onPress={() =>
                setShowPassword(
                  !showPassword,
                )
              }
            >
              <Ionicons
                name={
                  showPassword
                    ? "eye-outline"
                    : "eye-off-outline"
                }
                size={21}
                color="#777777"
              />
            </Pressable>
          </View>

          {errors.password && (
            <Text style={styles.errorText}>
              {errors.password.message}
            </Text>
          )}

          {/* Password strength */}

          {password.length > 0 && (
            <View
              style={
                styles.strengthContainer
              }
            >
              <View
                style={
                  styles.strengthBackground
                }
              >
                <View
                  style={[
                    styles.strengthBar,
                    {
                      width:
                        passwordStrength.width,
                    },
                  ]}
                />
              </View>

              <Text
                style={styles.strengthText}
              >
                {passwordStrength.label}
              </Text>
            </View>
          )}
        </View>

        {/* Confirm Password */}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Confirm Password
          </Text>

          <View
            style={[
              styles.inputContainer,
              errors.confirmPassword &&
                styles.inputError,
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color="#777777"
            />

            <Controller
              control={control}
              name="confirmPassword"
              render={({
                field: {
                  onChange,
                  value,
                },
              }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Confirm your password"
                  placeholderTextColor="#999999"
                  value={value}
                  onChangeText={onChange}
                  secureTextEntry={
                    !showConfirmPassword
                  }
                  autoCapitalize="none"
                />
              )}
            />

            <Pressable
              onPress={() =>
                setShowConfirmPassword(
                  !showConfirmPassword,
                )
              }
            >
              <Ionicons
                name={
                  showConfirmPassword
                    ? "eye-outline"
                    : "eye-off-outline"
                }
                size={21}
                color="#777777"
              />
            </Pressable>
          </View>

          {errors.confirmPassword && (
            <Text
              style={styles.errorText}
            >
              {
                errors.confirmPassword
                  .message
              }
            </Text>
          )}
        </View>

        {/* Terms */}

        <Controller
          control={control}
          name="terms"
          render={({
            field: {
              onChange,
              value,
            },
          }) => (
            <Pressable
              style={styles.checkboxRow}
              onPress={() =>
                onChange(!value)
              }
            >
              <View
                style={[
                  styles.checkbox,
                  value &&
                    styles.checkboxChecked,
                ]}
              >
                {value && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color="#FFFFFF"
                  />
                )}
              </View>

              <Text
                style={styles.checkboxText}
              >
                I agree to the{" "}
                <Text style={styles.link}>
                  Terms & Conditions
                </Text>{" "}
                and{" "}
                <Text style={styles.link}>
                  Privacy Policy
                </Text>
              </Text>
            </Pressable>
          )}
        />

        {errors.terms && (
          <Text style={styles.errorText}>
            {errors.terms.message}
          </Text>
        )}

        {/* Robot */}

        <Controller
          control={control}
          name="robot"
          render={({
            field: {
              onChange,
              value,
            },
          }) => (
            <Pressable
              style={styles.robotContainer}
              onPress={() =>
                onChange(!value)
              }
            >
              <View
                style={[
                  styles.checkbox,
                  value &&
                    styles.checkboxChecked,
                ]}
              >
                {value && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color="#FFFFFF"
                  />
                )}
              </View>

              <Text
                style={styles.robotText}
              >
                I'm not a robot
              </Text>

              <Text
                style={styles.robotIcon}
              >
                🤖
              </Text>
            </Pressable>
          )}
        />

        {errors.robot && (
          <Text style={styles.errorText}>
            {errors.robot.message}
          </Text>
        )}

        {/* Register Button */}

        <Pressable
          style={[
            styles.registerButton,
            loading &&
              styles.registerButtonDisabled,
          ]}
          onPress={handleSubmit(onSubmit)}
          disabled={loading}
        >
          <Text
            style={
              styles.registerButtonText
            }
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </Text>
        </Pressable>

        {/* Login */}

        <View
          style={styles.loginContainer}
        >
          <Text style={styles.loginText}>
            Already have an account?
          </Text>

          <Pressable
            onPress={() =>
              router.replace("/login")
            }
          >
            <Text
              style={styles.loginLink}
            >
              Login
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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

  scrollContent: {
    padding: 24,
    paddingBottom: 50,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  header: {
    alignItems: "center",
    marginBottom: 30,
  },

  logo: {
    fontSize: 48,
    marginBottom: 10,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#222222",
  },

  subtitle: {
    marginTop: 7,
    fontSize: 14,
    color: "#777777",
  },

  inputGroup: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333333",
    marginBottom: 8,
  },

  inputContainer: {
    height: 52,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3E3E3",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  inputError: {
    borderColor: "#FF5A5F",
  },

  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: "#222222",
  },

  errorText: {
    marginTop: 6,
    fontSize: 12,
    color: "#FF5A5F",
  },

  strengthContainer: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  strengthBackground: {
    flex: 1,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#E5E5E5",
    overflow: "hidden",
  },

  strengthBar: {
    height: "100%",
    backgroundColor: "#6C63FF",
  },

  strengthText: {
    fontSize: 12,
    color: "#777777",
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 14,
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#CCCCCC",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  checkboxChecked: {
    backgroundColor: "#6C63FF",
    borderColor: "#6C63FF",
  },

  checkboxText: {
    flex: 1,
    fontSize: 13,
    color: "#666666",
    lineHeight: 20,
  },

  link: {
    color: "#6C63FF",
    fontWeight: "600",
  },

  robotContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E3E3E3",
    padding: 14,
    marginBottom: 20,
  },

  robotText: {
    flex: 1,
    fontSize: 14,
    color: "#444444",
  },

  robotIcon: {
    fontSize: 24,
  },

  registerButton: {
    height: 54,
    borderRadius: 14,
    backgroundColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 5,
  },

  registerButtonDisabled: {
    opacity: 0.6,
  },

  registerButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 22,
  },

  loginText: {
    fontSize: 14,
    color: "#777777",
  },

  loginLink: {
    marginLeft: 5,
    fontSize: 14,
    color: "#6C63FF",
    fontWeight: "700",
  },
});