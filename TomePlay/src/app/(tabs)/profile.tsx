import { useState } from "react";
import { Pressable, Switch, Text, View } from "react-native";
import { router } from "expo-router";
import { ActionButton, Eyebrow, Field, Label, Page, Surface, TopBar } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/services/auth";

const avatars = ["🦊", "🐻", "🐸", "🐱", "🐼", "🐙"];

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  const { theme } = useApp();
  return (
    <View style={{ flex: 1, minWidth: "46%", padding: 14, borderRadius: 17, backgroundColor: theme.surfaceRaised }}>
      <Text style={{ color: theme.muted, fontSize: 10, fontWeight: "800", letterSpacing: 0.7 }}>{label}</Text>
      <Text style={{ color: theme.text, fontSize: 21, fontWeight: "900", marginTop: 6 }}>{value}</Text>
      <Text style={{ color: theme.muted, fontSize: 10, marginTop: 2 }}>{note}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { theme, profile, stats, volume, darkMode, setProfile, setVolume, setDarkMode } = useApp();
  const [username, setUsername] = useState(profile.username);
  const [credential, setCredential] = useState(profile.credential);
  const [password, setPassword] = useState("");
  const [saved, setSaved] = useState(false);
  const [profileError, setProfileError] = useState("");
  const winRate = Math.round((stats.wins / Math.max(stats.gamesPlayed, 1)) * 100);
  const hours = Math.floor(stats.playMinutes / 60);
  const minutes = stats.playMinutes % 60;

  const saveProfile = () => {
    if (!username.trim() || !credential.trim()) {
      setProfileError("Username and login credential are required.");
      setSaved(false);
      return;
    }
    if (password && password.length < 6) {
      setProfileError("New passwords must be at least 6 characters.");
      setSaved(false);
      return;
    }
    setProfile({ ...profile, username: username.trim(), credential: credential.trim() });
    setPassword("");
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

  return (
    <Page scroll>
      <TopBar title="Your profile" eyebrow="Player card & settings" />
      <View style={{ paddingHorizontal: 20, paddingBottom: 28, gap: 17 }}>
        <Surface style={{ gap: 15 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 13 }}>
            <View style={{ width: 62, height: 62, borderRadius: 21, backgroundColor: theme.accentSoft, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 32 }}>{profile.avatar}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Eyebrow>Your player card</Eyebrow>
              <Text style={{ color: theme.text, fontSize: 19, fontWeight: "900", marginTop: 4 }}>{profile.username}</Text>
              <Text style={{ color: theme.muted, fontSize: 12, marginTop: 3 }}>Member since today</Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9 }}>
            {[
              { label: "GAMES PLAYED", value: String(stats.gamesPlayed), note: "and counting" },
              { label: "PLAY TIME", value: `${hours}h ${minutes}m`, note: "well spent" },
              { label: "WIN RATE", value: `${winRate}%`, note: `${stats.wins} wins · ${stats.losses} losses` },
              { label: "BEST SCORE", value: stats.bestScore.toLocaleString(), note: `${stats.streak} day streak 🔥` },
            ].map((item) => <Stat key={item.label} {...item} />)}
          </View>
        </Surface>

        <Surface style={{ gap: 15 }}>
          <View style={{ gap: 4 }}>
            <Eyebrow>Make it you</Eyebrow>
            <Text style={{ color: theme.text, fontSize: 17, fontWeight: "900" }}>Profile details</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {avatars.map((avatar) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Choose ${avatar} profile picture`}
                key={avatar}
                onPress={() => setProfile({ ...profile, avatar })}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: profile.avatar === avatar ? theme.accentSoft : theme.surfaceRaised,
                  borderWidth: 1,
                  borderColor: profile.avatar === avatar ? theme.accent : theme.border,
                }}
              >
                <Text style={{ fontSize: 20 }}>{avatar}</Text>
              </Pressable>
            ))}
          </View>
          <Field label="Username" value={username} onChangeText={(text) => { setUsername(text); setSaved(false); }} />
          <Field
            label="Login credential"
            keyboardType="email-address"
            autoCapitalize="none"
            value={credential}
            onChangeText={(text) => { setCredential(text); setSaved(false); }}
          />
          <Field
            label="New password"
            placeholder="Leave blank to keep your current password"
            secureTextEntry
            value={password}
            onChangeText={(text) => { setPassword(text); setSaved(false); }}
          />
          {profileError ? <Text style={{ color: theme.accent, fontSize: 12 }}>{profileError}</Text> : null}
          {saved ? <Text style={{ color: theme.green, fontSize: 12, fontWeight: "700" }}>Profile updated for this session.</Text> : null}
          <ActionButton title="Save changes" onPress={saveProfile} />
        </Surface>

        <Surface style={{ gap: 16 }}>
          <View style={{ gap: 4 }}>
            <Eyebrow>Set the mood</Eyebrow>
            <Text style={{ color: theme.text, fontSize: 17, fontWeight: "900" }}>Preferences</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View>
              <Label style={{ fontWeight: "800" }}>Dark mode</Label>
              <Text style={{ color: theme.muted, fontSize: 11, marginTop: 3 }}>Easy on the eyes, day or night</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: theme.border, true: theme.accent }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Label style={{ fontWeight: "800" }}>Game volume</Label>
              <Text style={{ color: theme.accent, fontSize: 12, fontWeight: "900" }}>{volume}%</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 7 }}>
              {[0, 20, 40, 60, 80, 100].map((level) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Set volume to ${level} percent`}
                  key={level}
                  onPress={() => setVolume(level)}
                  style={{
                    flex: 1,
                    height: 8,
                    borderRadius: 8,
                    backgroundColor: level <= volume ? theme.accent : theme.surfaceRaised,
                  }}
                />
              ))}
            </View>
            <Text style={{ color: theme.muted, fontSize: 10 }}>Tap a level to set your preferred volume.</Text>
          </View>
        </Surface>

        <ActionButton title="Log out" kind="secondary" onPress={logout} />
        <Text style={{ color: theme.muted, fontSize: 10, textAlign: "center" }}>TomePlay · Made for the in-between moments</Text>
      </View>
    </Page>
  );
}