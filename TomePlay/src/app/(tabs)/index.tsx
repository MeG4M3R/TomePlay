import { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { games, type GameCategory } from "@/constants/games";
import { useApp } from "@/context/AppContext";
import {
  ActionButton,
  Eyebrow,
  GameCard,
  GameLogo,
  Page,
  Surface,
} from "@/components/ui";

const filters: ("All" | GameCategory)[] = [
  "All",
  "Quick",
  "Puzzle",
  "Strategy",
  "Arcade",
  "Cards",
];

export default function DiscoverScreen() {
  const { theme, profile, profilePhotoUri } = useApp();
  const [activeFilter, setActiveFilter] =
    useState<(typeof filters)[number]>("All");
  const [search, setSearch] = useState("");
  const filteredGames = useMemo(
    () =>
      games
        .filter(
          (game) =>
            (activeFilter === "All" || game.category === activeFilter) &&
            game.title.toLowerCase().includes(search.trim().toLowerCase()),
        )
        .sort((a, b) => Number(Boolean(b.route)) - Number(Boolean(a.route))),
    [activeFilter, search],
  );

  return (
    <Page scroll>
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: 22,
          gap: 22,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View>
            <Eyebrow>TomePlay - 404 Name Not Found</Eyebrow>
            <Text
              style={{
                color: theme.text,
                fontSize: 19,
                fontWeight: "900",
                marginTop: 5,
              }}
            >
              Hey, {profile.username.split(" ")[0]}!
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => router.push("/(tabs)/profile")}
            style={{
              width: 44,
              height: 44,
              borderRadius: 16,
              backgroundColor: theme.surfaceRaised,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {profilePhotoUri ? (
              <Image
                source={{ uri: profilePhotoUri }}
                resizeMode="cover"
                style={{ width: 44, height: 44, borderRadius: 16 }}
              />
            ) : (
              <Text style={{ fontSize: 22 }}>{profile.avatar}</Text>
            )}
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/game/quiz")}
          style={({ pressed }) => ({
            padding: 22,
            minHeight: 184,
            justifyContent: "space-between",
            borderRadius: 24,
            backgroundColor: theme.accentSoft,
            borderColor: theme.accent + "55",
            borderWidth: 1,
            overflow: "hidden",
            opacity: pressed ? 0.9 : 1,
          })}
        >
          <View
            style={{
              position: "absolute",
              right: 12,
              bottom: 12,
              opacity: 0.4,
            }}
          >
            <GameLogo gameId="quiz" size={108} />
          </View>
          <View style={{ gap: 8 }}>
            <Eyebrow>Quick play · 3 minutes</Eyebrow>
            <Text
              style={{
                color: theme.text,
                fontSize: 28,
                lineHeight: 32,
                fontWeight: "900",
                maxWidth: 255,
              }}
            >
              A little brain break?
            </Text>
            <Text style={{ color: theme.muted, fontSize: 13 }}>
              Five questions. Zero pressure.
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginTop: 12,
            }}
          >
            <Text
              style={{ color: theme.accent, fontSize: 13, fontWeight: "900" }}
            >
              Play Quick Quiz
            </Text>
            <Text style={{ color: theme.accent, fontSize: 15 }}>→</Text>
          </View>
        </Pressable>

        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <View>
            <Eyebrow>Your next move</Eyebrow>
            <Text
              style={{
                color: theme.text,
                fontSize: 23,
                fontWeight: "900",
                marginTop: 4,
              }}
            >
              Pick a game
            </Text>
          </View>
          <Text style={{ color: theme.muted, fontSize: 12 }}>
            {games.length} games
          </Text>
        </View>

        <View
          style={{
            height: 48,
            paddingHorizontal: 14,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: 15,
            backgroundColor: theme.surface,
          }}
        >
          <Text style={{ color: theme.muted, fontSize: 18 }}>⌕</Text>
          <TextInput
            accessibilityLabel="Search games"
            placeholder="Find your kind of fun"
            placeholderTextColor={theme.muted}
            value={search}
            onChangeText={setSearch}
            style={{
              flex: 1,
              color: theme.text,
              fontSize: 14,
              paddingVertical: 0,
            }}
          />
          {search ? (
            <Pressable
              onPress={() => setSearch("")}
              accessibilityLabel="Clear search"
            >
              <Text style={{ color: theme.muted }}>×</Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexDirection: "row", gap: 8 }}
        >
          {filters.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={{
                paddingHorizontal: 13,
                paddingVertical: 9,
                borderRadius: 14,
                backgroundColor:
                  activeFilter === filter ? theme.accent : theme.surface,
                borderWidth: 1,
                borderColor:
                  activeFilter === filter ? theme.accent : theme.border,
              }}
            >
              <Text
                style={{
                  color: activeFilter === filter ? "#FFFFFF" : theme.muted,
                  fontSize: 11,
                  fontWeight: "800",
                }}
              >
                {filter}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 11 }}>
          {filteredGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
          {filteredGames.length === 0 ? (
            <Surface style={{ width: "100%", alignItems: "center", gap: 8 }}>
              <Text
                style={{ color: theme.text, fontSize: 16, fontWeight: "800" }}
              >
                No games found
              </Text>
              <Text
                style={{
                  color: theme.muted,
                  fontSize: 13,
                  textAlign: "center",
                }}
              >
                Try another title or category.
              </Text>
              <ActionButton
                title="Clear search"
                kind="quiet"
                onPress={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
              />
            </Surface>
          ) : null}
        </View>
      </View>
    </Page>
  );
}
