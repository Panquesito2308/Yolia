
import { useEffect, useState } from "react";

import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";

// PUNTOS ANIMADOS DE CARGA
function LoadingDot({ delay }: { delay: number }) {
  const [animation] = useState(
    () => new Animated.Value(0)
  );

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),

        Animated.timing(animation, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),

        Animated.timing(animation, {
          toValue: 0,
          duration: 350,
          useNativeDriver: true,
        }),

        Animated.delay(600 - delay),
      ])
    );

    loop.start();

    return () => {
      loop.stop();
    };
  }, [animation, delay]);

  return (
    <Animated.View
      style={[
        styles.dot,
        {
          opacity: animation.interpolate({
            inputRange: [0, 1],
            outputRange: [0.3, 1],
          }),

          transform: [
            {
              scale: animation.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1.3],
              }),
            },
          ],
        },
      ]}
    />
  );
}

// PANTALLA PRINCIPAL DE CARGA
export default function LoadingScreen() {
  const [opacity] = useState(
    () => new Animated.Value(0)
  );

  const [translateY] = useState(
    () => new Animated.Value(18)
  );

  const [scale] = useState(
    () => new Animated.Value(1)
  );

  useEffect(() => {
    // ANIMACIÓN DE ENTRADA
    const entrance = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),

      Animated.timing(translateY, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    // ANIMACIÓN DE RESPIRACIÓN DEL LOGO
    const breathing = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.05,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),

        Animated.timing(scale, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    entrance.start();
    breathing.start();

    return () => {
      entrance.stop();
      breathing.stop();
    };
  }, [opacity, translateY, scale]);

  return (
    <LinearGradient
      colors={["#183326", "#204634", "#183326"]}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      <StatusBar style="light" />

      {/* DECORACIÓN DEL FONDO */}
      <View style={styles.circleTop} />
      <View style={styles.circleBottom} />

      {/* CONTENIDO PRINCIPAL */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        {/* LOGO DE YOLIA */}
        <Animated.Image
          source={require("../assets/images/YOLIA-W.png")}
          resizeMode="contain"
          accessibilityLabel="Logo de Yolia"
          style={[
            styles.logo,
            {
              transform: [{ scale }],
            },
          ]}
        />

        <Text style={styles.subtitle}>
          Conecta con la naturaleza
        </Text>

        {/* INDICADOR DE CARGA */}
        <View
          style={styles.loadingContainer}
          accessibilityRole="progressbar"
          accessibilityLabel="Cargando Yolia"
        >
          <View style={styles.dots}>
            <LoadingDot delay={0} />
            <LoadingDot delay={200} />
            <LoadingDot delay={400} />
          </View>

          <Text style={styles.loadingText}>
            Preparando tu experiencia...
          </Text>
        </View>
      </Animated.View>

      {/* PIE DE PANTALLA */}
      <View style={styles.footer}>
        <View style={styles.footerLine} />

        <Text style={styles.footerText}>
          SABIDURÍA NATURAL
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#183326",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  content: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  logo: {
    width: 250,
    height: 180,
  },

  subtitle: {
    color: "#C5D9C8",
    fontSize: 15,
    fontWeight: "400",
    letterSpacing: 0.6,
    textAlign: "center",
    marginTop: 8,
  },

  loadingContainer: {
    alignItems: "center",
    marginTop: 64,
  },

  dots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 18,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#DCEAD9",
  },

  loadingText: {
    color: "#AFC8B4",
    fontSize: 12,
    letterSpacing: 0.3,
    marginTop: 18,
  },

  circleTop: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    borderWidth: 40,
    borderColor: "rgba(255,255,255,0.035)",
    top: -180,
    right: -140,
  },

  circleBottom: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 180,
    borderWidth: 45,
    borderColor: "rgba(255,255,255,0.025)",
    bottom: -200,
    left: -180,
  },

  footer: {
    position: "absolute",
    bottom: 48,
    alignItems: "center",
  },

  footerLine: {
    width: 28,
    height: 1,
    backgroundColor: "#72967A",
    marginBottom: 12,
  },

  footerText: {
    color: "#AFC8B4",
    fontSize: 10,
    fontWeight: "500",
    letterSpacing: 2.5,
  },
});
