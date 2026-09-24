import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { scanHistory } from '@/store/historyStore';

/* =========================================================
   CONFIGURACIÓN DE ESCANEOS GRATUITOS
========================================================= */

const LIMITE_ESCANEOS_DIARIOS = 3;
const STORAGE_KEY = 'yolia.daily_scans';

type ScanData = {
  fecha: string;
  usados: number;
};

type PlantResult = {
  plantId: string;
  name: string;
  confidence: string;
  description: string;
};

/* =========================================================
   FECHA LOCAL
========================================================= */

function obtenerFechaActual() {
  const ahora = new Date();

  const year = ahora.getFullYear();

  const month = String(
    ahora.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    ahora.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/* =========================================================
   PANTALLA
========================================================= */

export default function ScanScreen() {
  const [permission, requestPermission] =
    useCameraPermissions();

  const cameraRef =
    useRef<CameraView | null>(null);

  const router = useRouter();

  const [photo, setPhoto] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [result, setResult] =
    useState<PlantResult | null>(null);

  const [escaneosUsados, setEscaneosUsados] =
    useState(0);

  const [cargandoLimite, setCargandoLimite] =
    useState(true);

  const escaneosRestantes =
    LIMITE_ESCANEOS_DIARIOS - escaneosUsados;

  /* =======================================================
     CARGAR ESCANEOS DEL DÍA
  ======================================================= */

  useEffect(() => {
    cargarEscaneos();
  }, []);

  async function cargarEscaneos() {
    try {
      const fechaActual =
        obtenerFechaActual();

      const guardado =
        await AsyncStorage.getItem(
          STORAGE_KEY
        );

      /*
       * No existe información todavía.
       * Comenzamos en 0.
       */
      if (!guardado) {
        const inicial: ScanData = {
          fecha: fechaActual,
          usados: 0,
        };

        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(inicial)
        );

        setEscaneosUsados(0);

        return;
      }

      const data: ScanData =
        JSON.parse(guardado);

      /*
       * Si cambió el día,
       * renovamos automáticamente.
       */
      if (data.fecha !== fechaActual) {
        const renovado: ScanData = {
          fecha: fechaActual,
          usados: 0,
        };

        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(renovado)
        );

        setEscaneosUsados(0);

        return;
      }

      /*
       * Mismo día.
       */
      const usados =
        Math.min(
          Number(data.usados) || 0,
          LIMITE_ESCANEOS_DIARIOS
        );

      setEscaneosUsados(usados);
    } catch (error) {
      console.error(
        'Error cargando escaneos:',
        error
      );

      setEscaneosUsados(0);
    } finally {
      setCargandoLimite(false);
    }
  }

  /* =======================================================
     REGISTRAR ESCANEO
  ======================================================= */

  async function registrarEscaneo() {
    const fechaActual =
      obtenerFechaActual();

    /*
     * Volvemos a revisar AsyncStorage
     * por si cambió el día mientras
     * la aplicación estaba abierta.
     */
    const guardado =
      await AsyncStorage.getItem(
        STORAGE_KEY
      );

    let usadosActuales = 0;

    if (guardado) {
      try {
        const data: ScanData =
          JSON.parse(guardado);

        if (data.fecha === fechaActual) {
          usadosActuales =
            Math.min(
              Number(data.usados) || 0,
              LIMITE_ESCANEOS_DIARIOS
            );
        }
      } catch (error) {
        console.error(
          'Error leyendo contador:',
          error
        );
      }
    }

    /*
     * Ya llegó al límite.
     */
    if (
      usadosActuales >=
      LIMITE_ESCANEOS_DIARIOS
    ) {
      setEscaneosUsados(
        LIMITE_ESCANEOS_DIARIOS
      );

      return false;
    }

    /*
     * Consumimos un escaneo.
     */
    const nuevosUsados =
      usadosActuales + 1;

    const nuevosDatos: ScanData = {
      fecha: fechaActual,
      usados: nuevosUsados,
    };

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(nuevosDatos)
    );

    setEscaneosUsados(
      nuevosUsados
    );

    return true;
  }

  /* =======================================================
     MOSTRAR LÍMITE
  ======================================================= */

  function mostrarLimite() {
    Alert.alert(
      'Límite diario alcanzado',
      'Has utilizado tus 3 escaneos gratuitos de hoy. Tus escaneos se renovarán mañana.',
      [
        {
          text: 'Entendido',
          style: 'cancel',
        },
        {
          text: 'Ver Premium',
          onPress: () => {
            /*
             * Después podemos conectar aquí
             * la pantalla o página Premium.
             */

            console.log(
              'Abrir Premium'
            );
          },
        },
      ]
    );
  }

  /* =======================================================
     TOMAR FOTO
  ======================================================= */

  async function takePhoto() {
    /*
     * No dejamos tomar foto si
     * todavía estamos cargando el contador.
     */
    if (cargandoLimite) {
      return;
    }

    /*
     * Comprobamos límite.
     */
    if (
      escaneosUsados >=
      LIMITE_ESCANEOS_DIARIOS
    ) {
      mostrarLimite();

      return;
    }

    if (!cameraRef.current) {
      return;
    }

    try {
      const resultPhoto =
        await cameraRef.current.takePictureAsync();

      /*
       * Por seguridad.
       */
      if (!resultPhoto?.uri) {
        return;
      }

      /*
       * Registramos el escaneo.
       */
      const permitido =
        await registrarEscaneo();

      if (!permitido) {
        mostrarLimite();

        return;
      }

      setPhoto(
        resultPhoto.uri
      );

      /*
       * Por ahora simulamos IA.
       *
       * Después aquí conectaremos
       * el modelo real.
       */
      analyzePlant(
        resultPhoto.uri
      );
    } catch (error) {
      console.error(
        'Error tomando fotografía:',
        error
      );

      Alert.alert(
        'Error',
        'No se pudo tomar la fotografía.'
      );
    }
  }

  /* =======================================================
     SIMULACIÓN DE IA
  ======================================================= */

  function analyzePlant(
    imageUri: string
  ) {
    setLoading(true);

    setResult(null);

    /*
     * SIMULACIÓN PARA PRESENTACIÓN.
     *
     * Después sustituimos este bloque
     * por la petición al modelo IA.
     */
    setTimeout(() => {
      const plantData: PlantResult = {
        plantId: '1',

        name: 'Manzanilla',

        confidence: '98%',

        description:
          'Excelente infusión para aliviar la ansiedad, reducir el estrés y calmar dolores estomacales de forma natural.',
      };

      /*
       * Mostrar resultado.
       */
      setResult(
        plantData
      );

      /*
       * Guardar en historial.
       */
      scanHistory.unshift({
        id: Date.now().toString(),

        ...plantData,

        image: imageUri,

        date:
          new Date().toLocaleDateString(),
      });

      setLoading(false);
    }, 2500);
  }

  /* =======================================================
     REINTENTAR
  ======================================================= */

  function reintentar() {
    /*
     * Reintentar NO consume otro escaneo
     * hasta que realmente tome otra foto.
     */

    setPhoto(null);

    setResult(null);

    setLoading(false);
  }

  /* =======================================================
     PERMISOS
  ======================================================= */

  if (!permission) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#FFFFFF',
        }}
      />
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <View style={styles.permissionIcon}>
          <Ionicons
            name="camera"
            size={48}
            color="#166534"
          />
        </View>

        <Text style={styles.permissionTitle}>
          Permiso de cámara
        </Text>

        <Text style={styles.permissionText}>
          Yolia necesita acceso a tu cámara
          para analizar e identificar plantas
          medicinales.
        </Text>

        <TouchableOpacity
          onPress={requestPermission}
          style={styles.permissionButton}
        >
          <Text
            style={
              styles.permissionButtonText
            }
          >
            Permitir acceso
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* =======================================================
     ESCÁNER
  ======================================================= */

  return (
    <View style={styles.container}>
      {/* ================================================
          CÁMARA / FOTO
      ================================================ */}

      {!photo ? (
        <CameraView
          ref={cameraRef}
          style={
            StyleSheet.absoluteFillObject
          }
          facing="back"
        />
      ) : (
        <Image
          source={{
            uri: photo,
          }}
          style={
            StyleSheet.absoluteFillObject
          }
        />
      )}

      {/* ================================================
          DEGRADADO SUPERIOR
      ================================================ */}

      <LinearGradient
        colors={[
          'rgba(0,0,0,0.75)',
          'transparent',
        ]}
        style={styles.topGradient}
      />

      {/* ================================================
          BOTÓN ATRÁS
      ================================================ */}

      <TouchableOpacity
        onPress={() =>
          router.back()
        }
        style={styles.closeButton}
      >
        <Ionicons
          name="close"
          size={24}
          color="#FFFFFF"
        />
      </TouchableOpacity>

      {/* ================================================
          CONTADOR
      ================================================ */}

      {!photo && (
        <View
          style={
            styles.counterContainer
          }
        >
          <Ionicons
            name="scan-outline"
            size={17}
            color="#FFFFFF"
          />

          <Text
            style={
              styles.counterText
            }
          >
            {cargandoLimite
              ? 'Cargando...'
              : `${Math.max(
                  escaneosRestantes,
                  0
                )} de 3 disponibles hoy`}
          </Text>
        </View>
      )}

      {/* ================================================
          MARCO DE ESCANEO
      ================================================ */}

      {!photo && (
        <View
          style={
            styles.scannerContainer
          }
        >
          <View
            style={
              styles.scannerFrame
            }
          >
            {/* ARRIBA */}

            <View
              style={
                styles.cornerRow
              }
            >
              <View
                style={[
                  styles.corner,
                  styles.topLeft,
                ]}
              />

              <View
                style={[
                  styles.corner,
                  styles.topRight,
                ]}
              />
            </View>

            {/* ABAJO */}

            <View
              style={
                styles.cornerRow
              }
            >
              <View
                style={[
                  styles.corner,
                  styles.bottomLeft,
                ]}
              />

              <View
                style={[
                  styles.corner,
                  styles.bottomRight,
                ]}
              />
            </View>
          </View>

          <Text
            style={
              styles.scannerText
            }
          >
            Apunta hacia la planta
          </Text>

          {!cargandoLimite &&
            escaneosUsados >=
              LIMITE_ESCANEOS_DIARIOS && (
              <View
                style={
                  styles.limitBadge
                }
              >
                <Ionicons
                  name="time-outline"
                  size={18}
                  color="#FFFFFF"
                />

                <Text
                  style={
                    styles.limitBadgeText
                  }
                >
                  Tus escaneos se
                  renovarán mañana
                </Text>
              </View>
            )}
        </View>
      )}

      {/* ================================================
          ZONA INFERIOR
      ================================================ */}

      <View
        style={
          styles.bottomContainer
        }
      >
        {/* ==============================================
            BOTÓN CAPTURAR
        ============================================== */}

        {!photo && (
          <View
            style={{
              alignItems: 'center',
            }}
          >
            <TouchableOpacity
              onPress={
                escaneosUsados >=
                LIMITE_ESCANEOS_DIARIOS
                  ? mostrarLimite
                  : takePhoto
              }
              disabled={
                cargandoLimite
              }
              style={[
                styles.captureButton,

                escaneosUsados >=
                  LIMITE_ESCANEOS_DIARIOS &&
                  styles.captureButtonDisabled,
              ]}
            >
              <View
                style={[
                  styles.captureInner,

                  escaneosUsados >=
                    LIMITE_ESCANEOS_DIARIOS &&
                    styles.captureInnerDisabled,
                ]}
              />
            </TouchableOpacity>

            {!cargandoLimite && (
              <Text
                style={
                  styles.bottomCounter
                }
              >
                {escaneosUsados >=
                LIMITE_ESCANEOS_DIARIOS
                  ? 'Límite diario alcanzado'
                  : `${escaneosRestantes} ${
                      escaneosRestantes ===
                      1
                        ? 'escaneo disponible'
                        : 'escaneos disponibles'
                    }`}
              </Text>
            )}
          </View>
        )}

        {/* ==============================================
            ANALIZANDO
        ============================================== */}

        {loading && (
          <View
            style={
              styles.loadingCard
            }
          >
            <ActivityIndicator
              size="large"
              color="#166534"
            />

            <Text
              style={
                styles.loadingTitle
              }
            >
              Analizando imagen...
            </Text>

            <Text
              style={
                styles.loadingText
              }
            >
              Yolia está procesando
              la imagen
            </Text>
          </View>
        )}

        {/* ==============================================
            RESULTADO
        ============================================== */}

        {result && !loading && (
          <View
            style={
              styles.resultCard
            }
          >
            <View
              style={
                styles.resultHeader
              }
            >
              <View
                style={
                  styles.matchBadge
                }
              >
                <Text
                  style={
                    styles.matchText
                  }
                >
                  RESULTADO SIMULADO
                </Text>
              </View>

              <Text
                style={
                  styles.confidence
                }
              >
                {result.confidence}
              </Text>
            </View>

            <Text
              style={
                styles.plantName
              }
            >
              {result.name}
            </Text>

            <Text
              style={
                styles.description
              }
            >
              {result.description}
            </Text>

            {/* Escaneos restantes */}

            <View
              style={
                styles.remainingBox
              }
            >
              <Ionicons
                name="scan-outline"
                size={18}
                color="#166534"
              />

              <Text
                style={
                  styles.remainingText
                }
              >
                {escaneosRestantes >
                0
                  ? `Te ${
                      escaneosRestantes ===
                      1
                        ? 'queda'
                        : 'quedan'
                    } ${escaneosRestantes} ${
                      escaneosRestantes ===
                      1
                        ? 'escaneo'
                        : 'escaneos'
                    } hoy`
                  : 'Has utilizado tus 3 escaneos de hoy'}
              </Text>
            </View>

            <View
              style={
                styles.actions
              }
            >
              <TouchableOpacity
                onPress={
                  escaneosUsados >=
                  LIMITE_ESCANEOS_DIARIOS
                    ? mostrarLimite
                    : reintentar
                }
                style={
                  styles.retryButton
                }
              >
                <Text
                  style={
                    styles.retryText
                  }
                >
                  {escaneosUsados >=
                  LIMITE_ESCANEOS_DIARIOS
                    ? 'Límite alcanzado'
                    : 'Escanear otra'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname:
                      '/plant/[id]',

                    params: {
                      id:
                        result.plantId,
                    },
                  })
                }
                style={
                  styles.detailsButton
                }
              >
                <Text
                  style={
                    styles.detailsText
                  }
                >
                  Ver detalles
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

/* =========================================================
   ESTILOS
========================================================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },

  permissionContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },

  permissionIcon: {
    width: 100,
    height: 100,
    backgroundColor: '#DCFCE7',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },

  permissionTitle: {
    color: '#111827',
    fontSize: 26,
    fontWeight: '900',
    marginBottom: 12,
    textAlign: 'center',
  },

  permissionText: {
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 16,
    paddingHorizontal: 20,
  },

  permissionButton: {
    marginTop: 40,
    backgroundColor: '#166534',
    paddingHorizontal: 32,
    paddingVertical: 18,
    borderRadius: 100,

    shadowColor: '#166534',
    shadowOpacity: 0.3,
    shadowRadius: 15,
    shadowOffset: {
      width: 0,
      height: 6,
    },

    elevation: 8,
  },

  permissionButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 160,
  },

  closeButton: {
    position: 'absolute',
    top: 50,
    left: 20,

    width: 44,
    height: 44,

    borderRadius: 22,

    backgroundColor:
      'rgba(255,255,255,0.3)',

    justifyContent: 'center',
    alignItems: 'center',
  },

  counterContainer: {
    position: 'absolute',
    top: 54,
    right: 20,

    flexDirection: 'row',
    alignItems: 'center',

    gap: 6,

    backgroundColor:
      'rgba(0,0,0,0.45)',

    paddingHorizontal: 14,
    paddingVertical: 9,

    borderRadius: 100,
  },

  counterText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },

  scannerContainer: {
    flex: 1,

    justifyContent: 'center',
    alignItems: 'center',
  },

  scannerFrame: {
    width: 260,
    height: 260,

    justifyContent:
      'space-between',
  },

  cornerRow: {
    flexDirection: 'row',

    justifyContent:
      'space-between',
  },

  corner: {
    width: 40,
    height: 40,

    borderColor: '#FFFFFF',
  },

  topLeft: {
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 24,
  },

  topRight: {
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 24,
  },

  bottomLeft: {
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 24,
  },

  bottomRight: {
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 24,
  },

  scannerText: {
    color: '#FFFFFF',

    marginTop: 24,

    fontSize: 16,

    fontWeight: '600',

    textShadowColor:
      'rgba(0,0,0,0.5)',

    textShadowOffset: {
      width: 0,
      height: 1,
    },

    textShadowRadius: 4,
  },

  limitBadge: {
    marginTop: 16,

    flexDirection: 'row',
    alignItems: 'center',

    gap: 7,

    backgroundColor:
      'rgba(0,0,0,0.55)',

    paddingHorizontal: 14,
    paddingVertical: 9,

    borderRadius: 100,
  },

  limitBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },

  bottomContainer: {
    position: 'absolute',

    bottom: 0,
    left: 0,
    right: 0,

    padding: 24,

    paddingBottom: 50,
  },

  captureButton: {
    width: 80,
    height: 80,

    borderRadius: 40,

    borderWidth: 4,
    borderColor: '#FFFFFF',

    justifyContent: 'center',
    alignItems: 'center',

    backgroundColor:
      'transparent',
  },

  captureButtonDisabled: {
    opacity: 0.55,
  },

  captureInner: {
    width: 64,
    height: 64,

    borderRadius: 32,

    backgroundColor: '#FFFFFF',
  },

  captureInnerDisabled: {
    backgroundColor: '#9CA3AF',
  },

  bottomCounter: {
    color: '#FFFFFF',

    fontSize: 13,

    fontWeight: '700',

    marginTop: 12,

    textShadowColor:
      'rgba(0,0,0,0.8)',

    textShadowOffset: {
      width: 0,
      height: 1,
    },

    textShadowRadius: 3,
  },

  loadingCard: {
    backgroundColor: '#FFFFFF',

    borderRadius: 24,

    padding: 24,

    alignItems: 'center',

    shadowColor: '#000',

    shadowOpacity: 0.15,

    shadowRadius: 20,

    elevation: 10,
  },

  loadingTitle: {
    marginTop: 16,

    fontSize: 18,

    fontWeight: 'bold',

    color: '#111827',
  },

  loadingText: {
    color: '#6B7280',

    marginTop: 4,
  },

  resultCard: {
    backgroundColor: '#FFFFFF',

    borderRadius: 32,

    padding: 28,

    shadowColor: '#000',

    shadowOpacity: 0.2,

    shadowRadius: 24,

    elevation: 15,
  },

  resultHeader: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent:
      'space-between',

    marginBottom: 16,
  },

  matchBadge: {
    backgroundColor: '#DCFCE7',

    paddingHorizontal: 12,

    paddingVertical: 6,

    borderRadius: 8,
  },

  matchText: {
    color: '#166534',

    fontWeight: 'bold',

    fontSize: 12,

    letterSpacing: 0.5,
  },

  confidence: {
    color: '#10B981',

    fontWeight: 'bold',

    fontSize: 14,
  },

  plantName: {
    color: '#111827',

    fontSize: 36,

    fontWeight: '900',

    letterSpacing: -1,
  },

  description: {
    color: '#4B5563',

    lineHeight: 24,

    fontSize: 16,

    marginTop: 12,

    marginBottom: 18,
  },

  remainingBox: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 8,

    backgroundColor: '#F0FDF4',

    paddingHorizontal: 14,

    paddingVertical: 11,

    borderRadius: 12,

    marginBottom: 20,
  },

  remainingText: {
    color: '#166534',

    fontWeight: '700',

    fontSize: 13,

    flex: 1,
  },

  actions: {
    flexDirection: 'row',

    gap: 12,
  },

  retryButton: {
    flex: 1,

    backgroundColor: '#F3F4F6',

    paddingVertical: 16,

    borderRadius: 16,

    alignItems: 'center',
  },

  retryText: {
    color: '#4B5563',

    fontWeight: 'bold',

    fontSize: 15,
  },

  detailsButton: {
    flex: 1,

    backgroundColor: '#111827',

    paddingVertical: 16,

    borderRadius: 16,

    alignItems: 'center',
  },

  detailsText: {
    color: '#FFFFFF',

    fontWeight: 'bold',

    fontSize: 15,
  },
});