import { Image, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useApp } from "@/context/AppContext";

export function AuthBrand({ subtitle }: { subtitle: string }) {
  const { theme, darkMode } = useApp();

  return (
    <View
      style={{
        height: 236,
        justifyContent: "flex-end",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <Image
        accessible={false}
        source={darkMode ? require("../assets/logo-dark.png") : require("../assets/logo-light.png")}
        resizeMode="contain"
        style={{
          position: "absolute",
          top: -24,
          width: "86%",
          height: 180,
          opacity: 0.3,
        }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[theme.background + "00", theme.background]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: "absolute", top: 96, right: 0, bottom: 0, left: 0 }}
      />
      <View style={{ alignItems: "center", gap: 5, paddingBottom: 8 }}>
        <Text
          style={{
            color: theme.accent,
            fontSize: 10,
            fontWeight: "800",
            letterSpacing: 1.8,
            textTransform: "uppercase",
          }}
        >
          404 Name Not Found presents
        </Text>
        <Text style={{ color: theme.text, fontSize: 36, fontWeight: "900", letterSpacing: -1.4 }}>
          Tome<Text style={{ color: theme.accent }}>Play</Text>
        </Text>
        <Text style={{ color: theme.muted, fontSize: 14, textAlign: "center" }}>{subtitle}</Text>
      </View>
    </View>
  );
}
