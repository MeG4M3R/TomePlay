import { Pressable, Switch, Text, View } from "react-native";
import { router } from "expo-router";
import { ActionButton, Eyebrow, Field, Label, Page, Surface, TopBar } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/services/auth";

import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  Switch,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ActionButton,
  Eyebrow,
  Field,
  Label,
  Page,
  Surface,
  TopBar,
} from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { keepPhoto } from "@/utils/photos";

const KEY = "tomeplay-profile-photo";
const avatars = ["🦊", "🐻", "🐸", "🐱", "🐼", "🐙"];

export default function ProfileScreen() {
  const {
    theme,
    profile,
    stats,
    volume,
    darkMode,
    setProfile,
    setVolume,
    setDarkMode,
  } = useApp();

  const [username, setUsername] = useState(profile.username);
  const [credential, setCredential] = useState(profile.credential);
  const [profileError, setProfileError] = useState("");
  const [saved, setSaved] = useState(false);

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    const load = async () => {
      try {
        const savedPhoto = await AsyncStorage.getItem(KEY);

        if (savedPhoto !== null) {
          setPhotoUri(savedPhoto);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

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

        await AsyncStorage.setItem(KEY, uri);
        setPhotoUri(uri);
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
    await supabase.auth.signOut();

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

  if (loading) {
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
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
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
            {avatars.map((avatar) => (
              <Pressable
                key={avatar}
                onPress={() => {
                  setProfile({
                    ...profile,
                    avatar,
                  });
                  setPhotoUri(null);
                  AsyncStorage.removeItem(KEY);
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
