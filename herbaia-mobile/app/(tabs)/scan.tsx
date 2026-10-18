import { scanHistory } from "@/store/historyStore";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type ScanResult = {
  plantId: string;
  name: string;
  confidence: string;
  description: string;
};

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();

  const cameraRef = useRef<CameraView>(null);

  const [photo, setPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);

  const router = useRouter();

  // 1. PANTALLA DE PERMISOS
  if (!permission) {
    return <View style={styles.permissionLoading} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <View style={styles.permissionIcon}>
          <Ionicons name="camera" size={48} color="#166534" />
        </View>

        <Text style={styles.permissionTitle}>Permiso de cámara</Text>

        <Text style={styles.permissionDescription}>
          Yolia necesita acceso a tu cámara para analizar e identificar plantas
          medicinales.
        </Text>

        <TouchableOpacity
          onPress={requestPermission}
          style={styles.permissionButton}
          activeOpacity={0.8}
        >
          <Text style={styles.permissionButtonText}>Permitir acceso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 2. CAPTURAR FOTOGRAFÍA
  async function takePhoto() {
    if (!cameraRef.current || loading) return;

    try {
      setLoading(true);

      const resultPhoto = await cameraRef.current.takePictureAsync();

      if (!resultPhoto?.uri) {
        setLoading(false);
        return;
      }

      setPhoto(resultPhoto.uri);

      analyzePlant(resultPhoto.uri);
    } catch (error) {
      console.error("Error al capturar fotografía:", error);
      setLoading(false);
    }
  }

  // 3. ANALIZAR PLANTA (SIMULACIÓN)
  function analyzePlant(imageUri: string) {
    setLoading(true);
    setResult(null);

    setTimeout(() => {
      const plantData: ScanResult = {
        plantId: "1",
        name: "Manzanilla",
        confidence: "98%",
        description:
          "Excelente infusión para aliviar la ansiedad, reducir el estrés y calmar dolores estomacales de forma natural.",
      };

      setResult(plantData);

      // GUARDAR RESULTADO EN HISTORIAL
      scanHistory.unshift({
        id: Date.now().toString(),
        ...plantData,
        image: imageUri,
        date: new Date().toLocaleDateString(),
      });

      setLoading(false);
    }, 2500);
  }

  // 4. REINICIAR ESCÁNER
  function resetScanner() {
    setPhoto(null);
    setResult(null);
    setLoading(false);
  }

  // 5. IR A DETALLES
  function viewDetails() {
    if (!result) return;

    router.push({
      pathname: "/plant/[id]",
      params: {
        id: result.plantId,
      },
    });
  }

  // 6. PANTALLA PRINCIPAL
  return (
    <View style={styles.container}>
      {/* CÁMARA O FOTOGRAFÍA */}
      {!photo ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
        />
      ) : (
        <Image
          source={{ uri: photo }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      )}

      {/* DEGRADADO SUPERIOR */}
      <LinearGradient
        colors={["rgba(0,0,0,0.6)", "transparent"]}
        style={styles.topGradient}
      />

      {/* BOTÓN REGRESAR */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
        activeOpacity={0.8}
      >
        <Ionicons name="close" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* MARCO DE ESCANEO */}
      {!photo && (
        <View style={styles.scanArea}>
          <View style={styles.scanFrame}>
            <View style={styles.cornerRow}>
              <View style={styles.topLeftCorner} />
              <View style={styles.topRightCorner} />
            </View>

            <View style={styles.cornerRow}>
              <View style={styles.bottomLeftCorner} />
              <View style={styles.bottomRightCorner} />
            </View>
          </View>

          <Text style={styles.scanInstruction}>
            Apunta a la planta medicinal
          </Text>
        </View>
      )}

      {/* CONTROLES INFERIORES */}
      <View style={styles.bottomContainer}>
        {/* BOTÓN CAPTURAR */}
        {!photo && (
          <View style={styles.captureContainer}>
            <TouchableOpacity
              onPress={takePhoto}
              disabled={loading}
              style={styles.captureButton}
              activeOpacity={0.8}
            >
              <View style={styles.captureInner} />
            </TouchableOpacity>
          </View>
        )}

        {/* ANALIZANDO */}
        {loading && (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#166534" />

            <Text style={styles.loadingTitle}>Analizando especie...</Text>

            <Text style={styles.loadingDescription}>
              Yolia está procesando la imagen
            </Text>
          </View>
        )}

        {/* RESULTADO */}
        {result && !loading && (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={styles.matchBadge}>
                <Text style={styles.matchText}>RESULTADO DE DEMOSTRACIÓN</Text>
              </View>

              <Text style={styles.confidence}>{result.confidence}</Text>
            </View>

            <Text style={styles.plantName}>{result.name}</Text>

            <Text style={styles.plantDescription}>{result.description}</Text>

            <View style={styles.actionRow}>
              <TouchableOpacity
                onPress={resetScanner}
                style={styles.retryButton}
                activeOpacity={0.8}
              >
                <Text style={styles.retryText}>Reintentar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={viewDetails}
                style={styles.detailsButton}
                activeOpacity={0.8}
              >
                <Text style={styles.detailsText}>Ver más detalles</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },

  permissionLoading: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  permissionContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 24,
    justifyContent: "center",
    alignItems: "center",
  },

  permissionIcon: {
    width: 100,
    height: 100,
    backgroundColor: "#DCFCE7",
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },

  permissionTitle: {
    color: "#111827",
    fontSize: 26,
    fontWeight: "900",
    marginBottom: 12,
    textAlign: "center",
  },

  permissionDescription: {
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 24,
    fontSize: 16,
    paddingHorizontal: 20,
  },

  permissionButton: {
    marginTop: 40,
    backgroundColor: "#166534",
    paddingHorizontal: 32,
    paddingVertical: 18,
    borderRadius: 100,
    shadowColor: "#166534",
    shadowOpacity: 0.3,
    shadowRadius: 15,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    elevation: 8,
  },

  permissionButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },

  topGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 140,
  },

  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  scanArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  scanFrame: {
    width: 260,
    height: 260,
    justifyContent: "space-between",
  },

  cornerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  topLeftCorner: {
    width: 40,
    height: 40,
    borderColor: "#FFFFFF",
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 24,
  },

  topRightCorner: {
    width: 40,
    height: 40,
    borderColor: "#FFFFFF",
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 24,
  },

  bottomLeftCorner: {
    width: 40,
    height: 40,
    borderColor: "#FFFFFF",
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 24,
  },

  bottomRightCorner: {
    width: 40,
    height: 40,
    borderColor: "#FFFFFF",
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 24,
  },

  scanInstruction: {
    color: "#FFFFFF",
    marginTop: 24,
    fontSize: 16,
    fontWeight: "600",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowRadius: 4,
  },

  bottomContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    paddingBottom: 50,
  },

  captureContainer: {
    alignItems: "center",
  },

  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },

  captureInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFFFFF",
  },

  loadingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },

  loadingTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },

  loadingDescription: {
    color: "#6B7280",
    marginTop: 4,
  },

  resultCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 32,
    padding: 28,
    shadowColor: "#000000",
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 15,
  },

  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  matchBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  matchText: {
    color: "#166534",
    fontWeight: "bold",
    fontSize: 12,
    letterSpacing: 0.5,
  },

  confidence: {
    color: "#10B981",
    fontWeight: "bold",
    fontSize: 14,
  },

  plantName: {
    color: "#111827",
    fontSize: 36,
    fontWeight: "900",
    letterSpacing: -1,
  },

  plantDescription: {
    color: "#4B5563",
    lineHeight: 24,
    fontSize: 16,
    marginTop: 12,
    marginBottom: 24,
  },

  actionRow: {
    flexDirection: "row",
    gap: 12,
  },

  retryButton: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },

  retryText: {
    color: "#4B5563",
    fontWeight: "bold",
    fontSize: 16,
  },

  detailsButton: {
    flex: 1,
    backgroundColor: "#111827",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },

  detailsText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
});
