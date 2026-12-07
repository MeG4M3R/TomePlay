import { useRef, useState } from "react";
import { Alert, Image, Pressable, Switch, Text, View } from "react-native";
import { router } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActionButton, Eyebrow, Field, Label, Page, Surface, TopBar } from "@/components/ui";
import { PROFILE_PHOTO_KEY, useApp } from "@/context/AppContext";
import { supabase } from "@/services/auth";
import { keepPhoto } from "@/utils/photos";

const avatars = ["🦊", "🐻", "🐸", "🐱", "🐼", "🐙"];

export default function ProfileScreen() {
  const {
    theme,
    profile,
    profilePhotoUri,
    profilePhotoLoading,
    stats,
    volume,
    darkMode,
    setProfile,
    setProfilePhotoUri,
    setVolume,
    setDarkMode,
  } = useApp();

  const [username, setUsername] = useState(profile.username);
  const [credential, setCredential] = useState(profile.credential);
  const [profileError, setProfileError] = useState("");
  const [saved, setSaved] = useState(false);

  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  const winRate = Math.round(
    (stats.wins / Math.max(stats.gamesPlayed, 1)) * 100
  );

  const hours = Math.floor(stats.playMinutes / 60);
  const minutes = stats.playMinutes % 60;

  const openCamera = async () => {
    if (!permission?.granted) {
      if (permission && !permission.canAskAgain) {
        Alert.alert(
          "Camera Permission",
          "Camera access is disabled. Enable it in your phone settings."
        );
        return;
      }

      const result = await requestPermission();

      if (!result.granted) {
        Alert.alert(
          "Permission Denied",
          "Camera permission is needed to take a profile photo."
        );
        return;
      }
    }

    setReady(false);
    setOpen(true);
  };

  const closeCamera = () => {
    setOpen(false);
    setReady(false);
  };

  const takePhoto = async () => {
    if (!ready || busy) return;

    setBusy(true);

    try {
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.7,
      });

      if (photo) {
        const uri = await keepPhoto(photo.uri);

        await AsyncStorage.setItem(PROFILE_PHOTO_KEY, uri);
        setProfilePhotoUri(uri);
      }

      closeCamera();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not save the photo.");
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = () => {
    if (!username.trim() || !credential.trim()) {
      setProfileError("Username and email are required.");
      setSaved(false);
      return;
    }

    setProfile({
      ...profile,
      username: username.trim(),
      credential: credential.trim(),
    });

    setProfileError("");
    setSaved(true);
  };

  const logout = async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("LOGOUT ERROR:", error);
        return;
      }
    }

    setProfile({
      username: "Player One",
      credential: "player@example.com",
      avatar: "🦊",
    });

    router.replace("/sign-in");
  };

  if (open) {
    return (
      <Page>
        <View
          style={{
            flex: 1,
            padding: 20,
            gap: 14,
          }}
        >
          <Text
            style={{
              color: theme.text,
              fontSize: 24,
              fontWeight: "800",
            }}
          >
            Take Profile Photo
          </Text>

          <CameraView
            ref={cameraRef}
            style={{ flex: 1 }}
            facing="front"
            onCameraReady={() => setReady(true)}
          />

          <ActionButton
            title={busy ? "Saving..." : "Take Photo"}
            onPress={takePhoto}
          />

          <ActionButton
            title="Cancel"
            kind="secondary"
            onPress={closeCamera}
          />
        </View>
      </Page>
    );
  }

  if (profilePhotoLoading) {
    return (
      <Page>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: theme.text }}>
            Loading profile...
          </Text>
        </View>
      </Page>
    );
  }

  return (
    <Page scroll>
      <TopBar
        title="Your profile"
        eyebrow="Player card & settings"
      />

      <View
        style={{
          paddingHorizontal: 20,
          paddingBottom: 28,
          gap: 17,
        }}
      >
        <Surface style={{ gap: 15 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 13,
            }}
          >
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 24,
                backgroundColor: theme.accentSoft,
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              {profilePhotoUri ? (
                <Image
                  source={{ uri: profilePhotoUri }}
                  style={{
                    width: 72,
                    height: 72,
                  }}
                />
              ) : (
                <Text style={{ fontSize: 36 }}>
                  {profile.avatar}
                </Text>
              )}
            </View>

            <View style={{ flex: 1 }}>
              <Eyebrow>Your player card</Eyebrow>

              <Text
                style={{
                  color: theme.text,
                  fontSize: 19,
                  fontWeight: "900",
                  marginTop: 4,
                }}
              >
                {profile.username}
              </Text>

              <Text
                style={{
                  color: theme.muted,
                  fontSize: 12,
                  marginTop: 3,
                }}
              >
                TomePlay Player
              </Text>
            </View>
          </View>

          <ActionButton
            title="Take Profile Photo"
            onPress={openCamera}
          />

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            {[
              {
                label: "GAMES PLAYED",
                value: String(stats.gamesPlayed),
              },
              {
                label: "PLAY TIME",
                value: `${hours}h ${minutes}m`,
              },
              {
                label: "WIN RATE",
                value: `${winRate}%`,
              },
              {
                label: "BEST SCORE",
                value: String(stats.bestScore),
              },
            ].map((item) => (
              <View
                key={item.label}
                style={{
                  width: "48%",
                  padding: 14,
                  borderRadius: 16,
                  backgroundColor: theme.surfaceRaised,
                  gap: 6,
                }}
              >
                <Text
                  style={{
                    color: theme.muted,
                    fontSize: 10,
                    fontWeight: "800",
                  }}
                >
                  {item.label}
                </Text>

                <Text
                  style={{
                    color: theme.text,
                    fontSize: 21,
                    fontWeight: "900",
                  }}
                >
                  {item.value}
                </Text>
              </View>
            ))}
          </View>
        </Surface>

        <Surface style={{ gap: 15 }}>
          <Eyebrow>Make it you</Eyebrow>

          <Text
            style={{
              color: theme.text,
              fontSize: 17,
              fontWeight: "900",
            }}
          >
            Profile Details
          </Text>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            {profilePhotoUri ? (
              <View
                style={{
                  width: 42,
                  height: 42,
                  position: "relative",
                }}
              >
                <Image
                  accessibilityLabel="Profile photo avatar"
                  source={{ uri: profilePhotoUri }}
                  resizeMode="cover"
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 14,
                    borderWidth: 2,
                    borderColor: theme.accent,
                  }}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Remove profile photo"
                  onPress={async () => {
                    try {
                      await AsyncStorage.removeItem(PROFILE_PHOTO_KEY);
                      setProfilePhotoUri(null);
                    } catch (error) {
                      console.error("REMOVE PROFILE PHOTO ERROR:", error);
                      Alert.alert("Error", "Could not remove the profile photo.");
                    }
                  }}
                  style={{
                    position: "absolute",
                    top: -5,
                    right: -5,
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: theme.surface,
                    borderWidth: 1,
                    borderColor: theme.border,
                  }}
                >
                  <Text style={{ color: theme.muted, fontSize: 14, lineHeight: 17 }}>
                    ×
                  </Text>
                </Pressable>
              </View>
            ) : null}
            {avatars.map((avatar) => (
              <Pressable
                key={avatar}
                onPress={() => {
                  setProfile({
                    ...profile,
                    avatar,
                  });
                  if (profilePhotoUri) {
                    AsyncStorage.removeItem(PROFILE_PHOTO_KEY)
                      .then(() => setProfilePhotoUri(null))
                      .catch((error: unknown) => {
                        console.error("REMOVE PROFILE PHOTO ERROR:", error);
                        Alert.alert("Error", "Could not remove the profile photo.");
                      });
                  }
                }}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor:
                    profile.avatar === avatar
                      ? theme.accentSoft
                      : theme.surfaceRaised,
                  borderWidth: 1,
                  borderColor: theme.border,
                }}
              >
                <Text style={{ fontSize: 20 }}>
                  {avatar}
                </Text>
              </Pressable>
            ))}
          </View>

          <Field
            label="Username"
            value={username}
            onChangeText={(text) => {
              setUsername(text);
              setSaved(false);
            }}
          />

          <Field
            label="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={credential}
            onChangeText={(text) => {
              setCredential(text);
              setSaved(false);
            }}
          />

          {profileError ? (
            <Text style={{ color: theme.accent }}>
              {profileError}
            </Text>
          ) : null}

          {saved ? (
            <Text style={{ color: theme.green }}>
              Profile updated for this session.
            </Text>
          ) : null}

          <ActionButton
            title="Save Changes"
            onPress={saveProfile}
          />
        </Surface>

        <Surface style={{ gap: 16 }}>
          <Eyebrow>Preferences</Eyebrow>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Label>Dark Mode</Label>

            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{
                false: theme.border,
                true: theme.accent,
              }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={{ gap: 12 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Label>Game Volume</Label>

              <Text style={{ color: theme.accent }}>
                {volume}%
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                gap: 7,
              }}
            >
              {[0, 20, 40, 60, 80, 100].map((level) => (
                <Pressable
                  key={level}
                  onPress={() => setVolume(level)}
                  style={{
                    flex: 1,
                    height: 10,
                    borderRadius: 8,
                    backgroundColor:
                      level <= volume
                        ? theme.accent
                        : theme.surfaceRaised,
                  }}
                />
              ))}
            </View>
          </View>
        </Surface>

        <ActionButton
          title="Log Out"
          kind="secondary"
          onPress={logout}
        />

        <Text
          style={{
            color: theme.muted,
            fontSize: 10,
            textAlign: "center",
          }}
        >
          TomePlay
        </Text>
      </View>
    </Page>
  );
}
