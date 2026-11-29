import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { File } from 'expo-file-system';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { fetch } from 'expo/fetch';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { scanHistory } from '@/store/historyStore';
import { useAuth } from '@/store/authStore';
// Cambia a false después de comprobar que la fotografía se ve bien.
const PRUEBA_CAMARA = false;
const LIMITE_ESCANEOS_DIARIOS = 3;
const STORAGE_KEY = 'yolia.daily_scans';
function claveContador(idUsuario: number | null): string {
  return idUsuario === null ? STORAGE_KEY : `${STORAGE_KEY}.usuario.${idUsuario}`;
}
type ScanData = {
  fecha: string;
  usados: number;
};
type PlantResult = {
  category?: string;
  scientificName?: string;
  plantId: string;
  name: string;
  confidence: string;
  description: string;
};
type IdentifyResponse = {
  ok?: boolean;
  identificada?: boolean;
  planta?: string;
  confianza?: number;
  mensaje?: string;
};
type CatalogPlant = {
  id_planta?: string | number;
  id?: string | number;
  nombre_comun?: string;
  nombre?: string;
  nombre_cientifico?: string;
  categoria?: string | { nombre?: string };
  nombre_categoria?: string;
};
function normalizarNombre(valor: string): string {
  return valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[_-]/g, ' ').replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ').trim();
}
async function buscarEnCatalogo(apiUrl: string, nombre: string): Promise<CatalogPlant | null> {
  try {
    const respuesta = await fetch(`${apiUrl}/api/plantas`);
    if (!respuesta.ok) return null;
    const datos: unknown = await respuesta.json();
    const lista: CatalogPlant[] = Array.isArray(datos) ? datos :
      datos && typeof datos === 'object' && 'plantas' in datos &&
      Array.isArray((datos as { plantas: unknown }).plantas)
        ? (datos as { plantas: CatalogPlant[] }).plantas : [];
    const buscado = normalizarNombre(nombre);
    return lista.find((p) =>
      [p.nombre_comun, p.nombre, p.nombre_cientifico].some(
        (n) => typeof n === 'string' && normalizarNombre(n) === buscado
      )
    ) ?? null;
  } catch (error) {
    console.warn('No se pudo consultar el catálogo:', error);
    return null;
  }
}

function obtenerFechaActual() {
  const ahora = new Date();
  const year = ahora.getFullYear();
  const month = String(ahora.getMonth() + 1).padStart(2, '0');
  const day = String(ahora.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
async function leerContador(clave: string): Promise<ScanData> {
  const fecha = obtenerFechaActual();
  const guardado = await AsyncStorage.getItem(clave);
  if (guardado) {
    try {
      const data = JSON.parse(guardado) as ScanData;
      const usados = Number(data.usados);
      if (data.fecha === fecha && Number.isFinite(usados)) {
        return {
          fecha,
          usados: Math.max(
            0,
            Math.min(Math.floor(usados), LIMITE_ESCANEOS_DIARIOS)
          ),
        };
      }
    } catch {
      // Se reemplaza un contador inválido.
    }
  }
  const inicial: ScanData = { fecha, usados: 0 };
  await AsyncStorage.setItem(
    clave,
    JSON.stringify(inicial)
  );
  return inicial;
}
export default function ScanScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const { ready, user, token } = useAuth();
  const tieneSesion = Boolean(ready && token && user);
  const idUsuario = tieneSesion && user ? user.id_usuario : null;
  const esPremium = Boolean(ready && token && user?.es_premium);
  const claveActual = claveContador(idUsuario);
  const claveActualRef = useRef(claveActual);
  const [permission, requestPermission, getPermission] =
    useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const ocupadoRef = useRef(false);
  const mountedRef = useRef(true);
  const requestRef = useRef<AbortController | null>(null);
  const [appActiva, setAppActiva] = useState(
    AppState.currentState === 'active'
  );
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraKey, setCameraKey] = useState(0);
  const [photo, setPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [capturando, setCapturando] = useState(false);
  const [result, setResult] = useState<PlantResult | null>(null);
  const [escaneosUsados, setEscaneosUsados] = useState(0);
  const [cargandoLimite, setCargandoLimite] = useState(true);
  const [errorLimite, setErrorLimite] = useState(false);
  const escaneosRestantes = esPremium
    ? Infinity
    : Math.max(LIMITE_ESCANEOS_DIARIOS - escaneosUsados, 0);
  const camaraVisible =
    isFocused &&
    appActiva &&
    !photo &&
    permission?.granted === true;
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestRef.current?.abort();
    };
  }, []);
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (estado) => {
        setAppActiva(estado === 'active');
        setCameraReady(false);
        if (estado === 'active') {
          void getPermission().catch((error) => {
            console.warn('No se pudo revisar el permiso:', error);
          });
        }
      }
    );
    return () => subscription.remove();
  }, [getPermission]);
  useEffect(() => {
    claveActualRef.current = claveActual;
  }, [claveActual]);
  useEffect(() => {
    if (!isFocused || !appActiva || !ready) {
      return;
    }
    let vigente = true;
    async function cargar() {
      setCargandoLimite(true);
      setErrorLimite(false);
      try {
        const data = await leerContador(claveActual);
        if (vigente) {
          setEscaneosUsados(data.usados);
        }
      } catch (error) {
        console.error('Error cargando contador:', error);
        if (vigente) {
          setErrorLimite(true);
        }
      } finally {
        if (vigente) {
          setCargandoLimite(false);
        }
      }
    }
    void cargar();
    return () => {
      vigente = false;
    };
  }, [isFocused, appActiva, ready, claveActual]);
  function mostrarLimite() {
    Alert.alert(
      'Límite diario alcanzado',
      'Has utilizado tus 3 escaneos gratuitos de hoy. Se renovarán mañana.',
      [{ text: 'Entendido' }]
    );
  }
  function reiniciarCamara() {
    setCameraReady(false);
    setCameraError(null);
    setCameraKey((actual) => actual + 1);
  }
  function reintentar() {
    if (ocupadoRef.current) {
      return;
    }
    setCameraReady(false);
    setCameraError(null);
    setResult(null);
    setPhoto(null);
    setCameraKey((actual) => actual + 1);
  }
  async function solicitarPermiso() {
    try {
      if (permission?.canAskAgain === false) {
        await Linking.openSettings();
      } else {
        await requestPermission();
      }
    } catch {
      Alert.alert(
        'Permiso de cámara',
        'Revisa el permiso de cámara en los ajustes de Expo Go.'
      );
    }
  }
  async function analyzePlant(imageUri: string): Promise<boolean> {
    if (!ready || !user || !token) {
      Alert.alert('Inicia sesión', 'Debes iniciar sesión para identificar plantas.');
      return false;
    }
    setLoading(true);
    setResult(null);
    const controller = new AbortController();
    requestRef.current = controller;
    const timeout = setTimeout(
      () => controller.abort(),
      60000
    );
    try {
      const apiUrl = process.env.EXPO_PUBLIC_API_URL
        ?.trim()
        .replace(/\/+$/, '');
      if (!apiUrl) {
        throw new Error(
          'Configura EXPO_PUBLIC_API_URL en el .env de la app móvil.'
        );
      }
      const archivo = new File(imageUri);
      if (!archivo.exists) {
        throw new Error(
          'No se encontró la fotografía. Intenta tomar otra.'
        );
      }
      const formData = new FormData();
      formData.append('imagen', archivo, 'planta.jpg');
      const response = await fetch(
        `${apiUrl}/api/ia/identificar`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
          signal: controller.signal,
        }
      );
      const texto = await response.text();
      let data: IdentifyResponse;
      try {
        data = JSON.parse(texto);
      } catch {
        throw new Error(
          `El servidor devolvió una respuesta no válida (HTTP ${response.status}).`
        );
      }
      if (!response.ok || !data?.ok) {
        throw new Error(
          data?.mensaje || 'No se pudo analizar la imagen.'
        );
      }
      if (!mountedRef.current) {
        return false;
      }
      if (!data.identificada || !data.planta) {
        Alert.alert(
          'Sin identificación',
          'No se reconoció una planta. Puedes tomar otra fotografía.'
        );
        return true;
      }
      const nombre = String(data.planta).replace(/_/g, ' ');
      const confianza = Number(data.confianza);
      const catalogo = await buscarEnCatalogo(apiUrl, nombre);
      if (!mountedRef.current) return false;
      const categoria = typeof catalogo?.categoria === 'string'
        ? catalogo.categoria : catalogo?.categoria?.nombre ?? catalogo?.nombre_categoria;
      const plantData: PlantResult = {
        category: categoria,
        scientificName: catalogo?.nombre_cientifico,
        plantId: catalogo?.id_planta != null || catalogo?.id != null ? String(catalogo.id_planta ?? catalogo.id) : '',
        name: nombre.charAt(0).toUpperCase() + nombre.slice(1),
        confidence: Number.isFinite(confianza)
          ? `${confianza.toFixed(2)}%`
          : 'Sin dato',
        description:
          'Identificación preliminar mediante inteligencia artificial. No utilices esta predicción como única referencia para consumir o aplicar una planta.',
      };
      setResult(plantData);
      scanHistory.unshift({
        id: Date.now().toString(),
        ...plantData,
        image: imageUri,
        date: new Date().toLocaleDateString(),
      });
      return true;
    } catch (error) {
      console.error('Error al analizar planta:', error);
      if (!mountedRef.current) {
        return false;
      }
      const mensaje =
        controller.signal.aborted
          ? 'El análisis se interrumpió o el servidor tardó demasiado en responder.'
          : error instanceof Error
            ? error.message
            : 'No se pudo conectar con el servidor de Yolia.';
      Alert.alert('Error al analizar', mensaje);
      return false;
    } finally {
      clearTimeout(timeout);
      if (requestRef.current === controller) {
        requestRef.current = null;
      }
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }
  async function takePhoto() {
    if (!ready || !user || !token) {
      Alert.alert('Inicia sesión', 'Debes iniciar sesión para escanear plantas.', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Iniciar sesión', onPress: () => router.push('/login') },
      ]);
      return;
    }
    if (
      ocupadoRef.current ||
      !cameraReady ||
      !camaraVisible ||
      !cameraRef.current
    ) {
      return;
    }
    if (!PRUEBA_CAMARA && (!ready || cargandoLimite || errorLimite)) {
      return;
    }
    ocupadoRef.current = true;
    setCapturando(true);
    try {
      let contador: ScanData | null = null;
      const claveAlCapturar = claveActual;
      const premiumAlCapturar = esPremium;
      if (!PRUEBA_CAMARA && !premiumAlCapturar) {
        contador = await leerContador(claveAlCapturar);
        if (!ready || !user || !token) return;
        if (claveActualRef.current !== claveAlCapturar) return;
        setEscaneosUsados(contador.usados);
        if (contador.usados >= LIMITE_ESCANEOS_DIARIOS) {
          mostrarLimite();
          return;
        }
      }
      const camera = cameraRef.current;
      if (!camera) {
        return;
      }
      const foto = await camera.takePictureAsync({
        quality: 0.8,
      });
      if (!foto?.uri || !mountedRef.current) {
        return;
      }
      setCameraReady(false);
      setResult(null);
      setPhoto(foto.uri);
      // En modo prueba solo mostramos la fotografía.
      if (PRUEBA_CAMARA) {
        return;
      }
      if (!ready || !user || !token) return;
      const analisisCorrecto = await analyzePlant(foto.uri);
      // Solo cobrar análisis procesados correctamente por el servidor.
      // No cobrar errores de Roboflow, red o configuración.
      if (analisisCorrecto && !premiumAlCapturar && contador && ready && user && token) {
        const nuevosDatos: ScanData = {
          fecha: contador.fecha,
          usados: Math.min(contador.usados + 1, LIMITE_ESCANEOS_DIARIOS),
        };
        await AsyncStorage.setItem(
          claveAlCapturar,
          JSON.stringify(nuevosDatos)
        );
        if (mountedRef.current && claveActualRef.current === claveAlCapturar) {
          setEscaneosUsados(nuevosDatos.usados);
        }
      }
    } catch (error) {
      console.error('Error capturando fotografía:', error);
      if (mountedRef.current) {
        Alert.alert(
          'No se pudo completar la captura',
          error instanceof Error
            ? error.message
            : 'Sal del escáner y vuelve a intentarlo.'
        );
      }
    } finally {
      ocupadoRef.current = false;
      if (mountedRef.current) {
        setCapturando(false);
      }
    }
  }
  if (!ready) {
    return (
      <View style={styles.permissionContainer}>
        <ActivityIndicator size="large" color="#166534" />
        <Text style={styles.permissionText}>Comprobando sesión…</Text>
      </View>
    );
  }
  if (!tieneSesion) {
    return (
      <View style={styles.permissionContainer}>
        <Ionicons name="lock-closed-outline" size={56} color="#166534" />
        <Text style={styles.permissionTitle}>Inicia sesión para escanear</Text>
        <Text style={styles.permissionText}>Puedes explorar el catálogo como invitado, pero necesitas iniciar sesión para identificar plantas.</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={() => router.push('/login')}>
          <Text style={styles.permissionButtonText}>Iniciar sesión</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ marginTop: 18 }} onPress={() => router.replace('/(tabs)')}>
          <Text style={{ color: '#166534', fontWeight: '700' }}>Volver al catálogo</Text>
        </TouchableOpacity>
      </View>
    );
  }
  if (!permission) {
    return (
      <View style={styles.permissionContainer}>
        <ActivityIndicator size="large" color="#166534" />
        <Text style={styles.permissionText}>
          Comprobando permiso de cámara…
        </Text>
      </View>
    );
  }
  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <View style={styles.permissionIcon}>
          <Ionicons name="camera" size={48} color="#166534" />
        </View>
        <Text style={styles.permissionTitle}>
          Permiso de cámara
        </Text>
        <Text style={styles.permissionText}>
          Yolia necesita acceso a tu cámara para analizar
          e identificar plantas medicinales.
        </Text>
        <TouchableOpacity
          onPress={() => void solicitarPermiso()}
          style={styles.permissionButton}
        >
          <Text style={styles.permissionButtonText}>
            {permission.canAskAgain
              ? 'Permitir acceso'
              : 'Abrir ajustes'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ marginTop: 18 }}
          onPress={() => router.replace('/(tabs)')}
        >
          <Text style={{ color: '#166534', fontWeight: '700' }}>
            Regresar al inicio
          </Text>
        </TouchableOpacity>
      </View>
    );
  }
  return (
    <View style={styles.container}>
      {photo ? (
        <Image
          source={{ uri: photo }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onError={(event) => {
            Alert.alert(
              'No se pudo mostrar la foto',
              event.nativeEvent.error
            );
          }}
        />
      ) : camaraVisible ? (
        <CameraView
          key={cameraKey}
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
          mode="picture"
          onCameraReady={() => {
            setCameraError(null);
            setCameraReady(true);
          }}
          onMountError={(error) => {
            setCameraReady(false);
            setCameraError(error.message);
            console.error('Error iniciando cámara:', error.message);
          }}
        />
      ) : null}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0.75)', 'transparent']}
        style={styles.topGradient}
      />
      <TouchableOpacity
        onPress={() => router.replace('/(tabs)')}
        style={styles.closeButton}
        accessibilityLabel="Cerrar escáner"
      >
        <Ionicons name="close" size={24} color="#FFFFFF" />
      </TouchableOpacity>
      {!photo && (
        <View style={styles.counterContainer}>
          <Ionicons
            name="scan-outline"
            size={17}
            color="#FFFFFF"
          />
          <Text style={styles.counterText}>
            {PRUEBA_CAMARA
              ? 'Prueba de cámara'
              : cargandoLimite
                ? 'Cargando…'
                : errorLimite
                  ? 'Contador no disponible'
                  : esPremium
                    ? 'Escaneos ilimitados'
                    : `${escaneosRestantes} de 3 disponibles hoy`}
          </Text>
        </View>
      )}
      {!photo && (
        <View
          style={styles.scannerContainer}
          pointerEvents="box-none"
        >
          {cameraError ? (
            <View style={styles.cameraErrorCard}>
              <Ionicons
                name="camera-outline"
                size={42}
                color="#FFFFFF"
              />
              <Text style={styles.scannerText}>
                No se pudo iniciar la cámara
              </Text>
              <Text style={styles.cameraErrorText}>
                {cameraError}
              </Text>
              <TouchableOpacity
                onPress={reiniciarCamara}
                style={styles.permissionButton}
              >
                <Text style={styles.permissionButtonText}>
                  Reintentar cámara
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View
              pointerEvents="none"
              style={styles.frameContent}
            >
              <View style={styles.scannerFrame}>
                <View style={styles.cornerRow}>
                  <View style={[styles.corner, styles.topLeft]} />
                  <View style={[styles.corner, styles.topRight]} />
                </View>
                <View style={styles.cornerRow}>
                  <View style={[styles.corner, styles.bottomLeft]} />
                  <View style={[styles.corner, styles.bottomRight]} />
                </View>
              </View>
              {!cameraReady && (
                <ActivityIndicator
                  color="#FFFFFF"
                  size="large"
                  style={{ marginTop: 24 }}
                />
              )}
              <Text style={styles.scannerText}>
                {cameraReady
                  ? 'Apunta hacia la planta'
                  : 'Iniciando cámara…'}
              </Text>
              {!PRUEBA_CAMARA &&
                !cargandoLimite &&
                !esPremium && escaneosRestantes === 0 && (
                  <View style={styles.limitBadge}>
                    <Ionicons
                      name="time-outline"
                      size={18}
                      color="#FFFFFF"
                    />
                    <Text style={styles.limitBadgeText}>
                      Tus escaneos se renovarán mañana
                    </Text>
                  </View>
                )}
            </View>
          )}
        </View>
      )}
      <View style={styles.bottomContainer}>
        {!photo && (
          <View style={styles.frameContent}>
            <TouchableOpacity
              onPress={
                !PRUEBA_CAMARA && escaneosRestantes === 0
                  ? mostrarLimite
                  : () => void takePhoto()
              }
              disabled={
                !cameraReady ||
                capturando ||
                loading ||
                (!PRUEBA_CAMARA &&
                  (!ready || cargandoLimite || errorLimite))
              }
              accessibilityLabel="Tomar fotografía"
              style={[
                styles.captureButton,
                (!cameraReady || capturando) &&
                  styles.captureButtonDisabled,
              ]}
            >
              {capturando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <View style={styles.captureInner} />
              )}
            </TouchableOpacity>
            <Text style={styles.bottomCounter}>
              {PRUEBA_CAMARA
                ? 'La prueba no consume escaneos'
                : errorLimite
                  ? 'Sal y vuelve a entrar para cargar el contador'
                  : esPremium
                    ? 'Escaneos ilimitados'
                  : escaneosRestantes === 0
                    ? 'Límite diario alcanzado'
                    : `${escaneosRestantes} escaneos disponibles`}
            </Text>
          </View>
        )}
        {loading && (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#166534" />
            <Text style={styles.loadingTitle}>
              Analizando imagen…
            </Text>
            <Text style={styles.loadingText}>
              Yolia está procesando la imagen
            </Text>
          </View>
        )}
        {photo && !loading && !result && (
          <View style={styles.loadingCard}>
            <Text style={styles.loadingTitle}>
              {PRUEBA_CAMARA
                ? 'Fotografía de prueba'
                : 'Fotografía capturada'}
            </Text>
            <Text style={styles.previewText}>
              {PRUEBA_CAMARA
                ? 'Revisa si la fotografía muestra la planta o si también está negra.'
                : 'Puedes tomar otra fotografía para volver a intentarlo.'}
            </Text>
            <TouchableOpacity
              onPress={reintentar}
              disabled={capturando}
              style={styles.permissionButton}
            >
              <Text style={styles.permissionButtonText}>
                Tomar otra foto
              </Text>
            </TouchableOpacity>
          </View>
        )}
        {result && !loading && (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={styles.matchBadge}>
                <Text style={styles.matchText}>
                  RESULTADO DE IA
                </Text>
              </View>
              <Text style={styles.confidence}>
                {result.confidence}
              </Text>
            </View>
            <Text style={styles.plantName}>
              {result.name}
            </Text>
            {!!result.scientificName && <Text style={styles.scientificName}>{result.scientificName}</Text>}
            {!!result.category && <Text style={styles.categoryText}>Tipo: {result.category}</Text>}
            <Text style={styles.description}>{result.description}</Text>
            {!result.plantId && <Text style={styles.catalogNotice}>Esta planta aún no tiene una ficha vinculada en el catálogo.</Text>}
            <View style={styles.remainingBox}>
              <Ionicons
                name="scan-outline"
                size={18}
                color="#166534"
              />
              <Text style={styles.remainingText}>
                {esPremium
                  ? 'Escaneos ilimitados'
                  : escaneosRestantes > 0
                  ? `Escaneos restantes hoy: ${escaneosRestantes}`
                  : 'Has utilizado tus 3 escaneos de hoy'}
              </Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity
                onPress={
                  escaneosRestantes === 0
                    ? mostrarLimite
                    : reintentar
                }
                style={styles.retryButton}
              >
                <Text style={styles.retryText}>
                  {escaneosRestantes === 0
                    ? 'Límite alcanzado'
                    : 'Escanear otra'}
                </Text>
              </TouchableOpacity>
              {!!result.plantId && (
                <TouchableOpacity
                  onPress={() =>
                    router.push({
                      pathname: '/plant/[id]',
                      params: { id: result.plantId },
                    })
                  }
                  style={styles.detailsButton}
                >
                  <Text style={styles.detailsText}>
                    Más información
                  </Text>
                </TouchableOpacity>
              )}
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
    marginTop: 12,
  },
  permissionButton: {
    marginTop: 24,
    backgroundColor: '#166534',
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 100,
    alignItems: 'center',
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
    backgroundColor: 'rgba(255,255,255,0.3)',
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
    backgroundColor: 'rgba(0,0,0,0.45)',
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
  frameContent: {
    alignItems: 'center',
  },
  scannerFrame: {
    width: 260,
    height: 260,
    justifyContent: 'space-between',
  },
  cornerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  cameraErrorCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 24,
    padding: 24,
    marginHorizontal: 24,
  },
  cameraErrorText: {
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 12,
  },
  limitBadge: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(0,0,0,0.55)',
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
    backgroundColor: 'transparent',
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
  bottomCounter: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    elevation: 10,
  },
  loadingTitle: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  loadingText: {
    color: '#6B7280',
    marginTop: 4,
  },
  previewText: {
    color: '#6B7280',
    marginTop: 10,
    lineHeight: 22,
    textAlign: 'center',
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    padding: 28,
    elevation: 15,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  scientificName: { color: '#6B7280', fontStyle: 'italic', fontSize: 15, marginTop: 4 },
  categoryText: { color: '#166534', fontSize: 14, fontWeight: '700', marginTop: 8 },
  catalogNotice: { color: '#92400E', fontSize: 12, marginBottom: 12 },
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
