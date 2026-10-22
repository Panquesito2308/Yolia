
import {
  login,
  loginWithGoogle,
  register,
  useAuth,
} from '@/store/authStore';

import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';

import { Ionicons } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useState, type ComponentProps } from 'react';

import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// CONFIGURACI├ôN GOOGLE
const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

const GOOGLE_IOS_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

if (!GOOGLE_WEB_CLIENT_ID) {
  console.warn(
    'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID no est├í configurado.'
  );
}

GoogleSignin.configure({
  webClientId: GOOGLE_WEB_CLIENT_ID,
  iosClientId: GOOGLE_IOS_CLIENT_ID,
  offlineAccess: false,
});

// VALIDACIONES
function correoValido(email: string): boolean {
  return (
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
}

function nombreValido(nombre: string): boolean {
  return (
    nombre.length >= 3 &&
    nombre.length <= 120 &&
    /^[\p{L}\p{M}\s.'-]+$/u.test(nombre)
  );
}

function passwordValida(password: string): boolean {
  return (
    password.length >= 8 &&
    new TextEncoder().encode(password).length <= 72
  );
}

export default function LoginScreen() {
  const router = useRouter();
  const { user, ready } = useAuth();

  const [mode, setMode] =
    useState<'login' | 'register'>('login');

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] =
    useState('');

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const [mostrarPassword, setMostrarPassword] =
    useState(false);

  const [mostrarConfirmacion, setMostrarConfirmacion] =
    useState(false);

  const bloqueado = loading || googleLoading;

  // LOGIN / REGISTRO
  async function onSubmit() {
    if (bloqueado) return;

    const email = correo.trim().toLowerCase();
    const name = nombre.trim();

    // No modificar las contrase├▒as con trim()
    const pass = password;
    const confirmacion = confirmarPassword;

    setError('');

    if (!email) {
      setError('Escribe tu correo electr├│nico.');
      return;
    }

    if (!correoValido(email)) {
      setError('Escribe un correo electr├│nico v├ílido.');
      return;
    }

    if (!pass) {
      setError('Escribe tu contrase├▒a.');
      return;
    }

    if (mode === 'register') {
      if (!nombreValido(name)) {
        setError(
          'El nombre debe tener entre 3 y 120 caracteres. ' +
          'Solo se permiten letras, espacios, ap├│strofes, ' +
          'puntos y guiones. No se aceptan etiquetas HTML.'
        );
        return;
      }

      if (!passwordValida(pass)) {
        setError(
          'La contrase├▒a debe tener al menos 8 caracteres ' +
          'y no superar 72 bytes.'
        );
        return;
      }

      if (!confirmacion) {
        setError('Confirma tu contrase├▒a.');
        return;
      }

      if (pass !== confirmacion) {
        setError('Las contrase├▒as no coinciden.');
        return;
      }
    }

    try {
      setLoading(true);

      if (mode === 'register') {
        await register(name, email, pass);
      } else {
        await login(email, pass);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === 'login'
            ? 'No se pudo iniciar sesi├│n.'
            : 'No se pudo crear la cuenta.'
      );
    } finally {
      setLoading(false);
    }
  }

  // GOOGLE
  async function onGoogleLogin() {
    if (bloqueado) return;

    setError('');

    try {
      setGoogleLoading(true);

      if (Platform.OS === 'android') {
        await GoogleSignin.hasPlayServices({
          showPlayServicesUpdateDialog: true,
        });
      }

      const resultado = await GoogleSignin.signIn();

      if (!isSuccessResponse(resultado)) {
        return;
      }

      const idToken = resultado.data.idToken;

      if (!idToken) {
        throw new Error(
          'Google no devolvi├│ un token de identidad.'
        );
      }

      await loginWithGoogle(idToken);
    } catch (err) {
      if (isErrorWithCode(err)) {
        if (err.code === statusCodes.IN_PROGRESS) {
          setError(
            'Ya hay un inicio de sesi├│n con Google en proceso.'
          );
        } else if (
          err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE
        ) {
          setError(
            'Google Play Services no est├í disponible o necesita actualizarse.'
          );
        } else {
          setError(
            err.message ||
            'No se pudo iniciar sesi├│n con Google.'
          );
        }
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'No se pudo iniciar sesi├│n con Google.'
        );
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  // CAMBIAR MODO
  function cambiarModo() {
    setError('');
    setNombre('');
    setPassword('');
    setConfirmarPassword('');
    setMostrarPassword(false);
    setMostrarConfirmacion(false);

    setMode((actual) =>
      actual === 'login' ? 'register' : 'login'
    );
  }

  if (ready && user) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios' ? 'padding' : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          disabled={bloqueado}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color="#166534"
          />
        </TouchableOpacity>

        <View style={styles.logo}>
          <Ionicons
            name="leaf"
            size={34}
            color="#FFFFFF"
          />
        </View>

        <Text style={styles.title}>Yolia</Text>

        <Text style={styles.subtitle}>
          {mode === 'login'
            ? 'Inicia sesi├│n para guardar tus plantas favoritas y acceder a tus funciones personales.'
            : 'Crea una cuenta para disfrutar de todas las funciones de Yolia.'}
        </Text>

        <View style={styles.card}>
          {mode === 'register' && (
            <Field
              icon="person-outline"
              placeholder="Nombre completo"
              value={nombre}
              onChangeText={(texto) => {
                setNombre(texto);
                if (error) setError('');
              }}
              autoCapitalize="words"
              editable={!bloqueado}
              returnKeyType="next"
              maxLength={120}
            />
          )}

          <Field
            icon="mail-outline"
            placeholder="Correo electr├│nico"
            value={correo}
            onChangeText={setCorreo}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            editable={!bloqueado}
            returnKeyType="next"
            maxLength={254}
          />

          <PasswordField
            placeholder="Contrase├▒a"
            value={password}
            onChangeText={setPassword}
            visible={mostrarPassword}
            onToggle={() =>
              setMostrarPassword((actual) => !actual)
            }
            editable={!bloqueado}
            onSubmitEditing={
              mode === 'login'
                ? () => void onSubmit()
                : undefined
            }
          />

          {mode === 'register' && (
            <>
              <PasswordField
                placeholder="Confirmar contrase├▒a"
                value={confirmarPassword}
                onChangeText={setConfirmarPassword}
                visible={mostrarConfirmacion}
                onToggle={() =>
                  setMostrarConfirmacion((actual) => !actual)
                }
                editable={!bloqueado}
                onSubmitEditing={() => void onSubmit()}
              />

              <Text style={styles.helper}>
                Tu contrase├▒a debe tener al menos 8 caracteres.
              </Text>
            </>
          )}

          {mode === 'login' && (
            <TouchableOpacity
              disabled={bloqueado}
              onPress={() => {
                setError('');
                router.push('/forgot-password');
              }}
              style={styles.forgotButton}
            >
              <Text style={styles.linkText}>
                ┬┐Olvidaste tu contrase├▒a?
              </Text>
            </TouchableOpacity>
          )}

          {!!error && (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={20}
                color="#B91C1C"
              />
              <Text style={styles.errorText}>
                {error}
              </Text>
            </View>
          )}

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => void onSubmit()}
            disabled={bloqueado}
            style={[
              styles.primaryButton,
              bloqueado && styles.disabledButton,
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>
                {mode === 'login'
                  ? 'Iniciar sesi├│n'
                  : 'Crear cuenta'}
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.separator}>
            <View style={styles.separatorLine} />
            <Text style={styles.separatorText}>o</Text>
            <View style={styles.separatorLine} />
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => void onGoogleLogin()}
            disabled={bloqueado}
            style={[
              styles.googleButton,
              bloqueado && styles.disabledButton,
            ]}
          >
            {googleLoading ? (
              <ActivityIndicator color="#166534" />
            ) : (
              <>
                <Ionicons
                  name="logo-google"
                  size={21}
                  color="#111827"
                />
                <Text style={styles.googleButtonText}>
                  Continuar con Google
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={cambiarModo}
            disabled={bloqueado}
            style={styles.changeModeButton}
          >
            <Text style={styles.linkText}>
              {mode === 'login'
                ? '┬┐No tienes cuenta? Reg├¡strate'
                : '┬┐Ya tienes cuenta? Inicia sesi├│n'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          disabled={bloqueado}
          style={styles.guestButton}
        >
          <Text style={styles.guestSubtitle}>
            ┬┐Quieres explorar primero?
          </Text>
          <Text style={styles.guestTitle}>
            Continuar como invitado
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Al utilizar Yolia aceptas nuestros t├®rminos
          de uso y aviso de privacidad.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// CAMPO NORMAL
function Field({
  icon,
  ...props
}: {
  icon: keyof typeof Ionicons.glyphMap;
} & ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.inputContainer}>
      <Ionicons
        name={icon}
        size={19}
        color="#6B7280"
      />
      <TextInput
        placeholderTextColor="#9CA3AF"
        style={styles.input}
        {...props}
      />
    </View>
  );
}

// CAMPO DE CONTRASE├æA
function PasswordField({
  visible,
  onToggle,
  ...props
}: {
  visible: boolean;
  onToggle: () => void;
} & ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.inputContainer}>
      <Ionicons
        name="lock-closed-outline"
        size={19}
        color="#6B7280"
      />

      <TextInput
        placeholderTextColor="#9CA3AF"
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
        {...props}
      />

      <TouchableOpacity
        onPress={onToggle}
        hitSlop={10}
      >
        <Ionicons
          name={
            visible
              ? 'eye-off-outline'
              : 'eye-outline'
          }
          size={21}
          color="#6B7280"
        />
      </TouchableOpacity>
    </View>
  );
}

// ESTILOS
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F8',
  },
  scroll: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#166534',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#111827',
  },
  subtitle: {
    marginTop: 8,
    color: '#6B7280',
    fontSize: 16,
    lineHeight: 24,
  },
  card: {
    marginTop: 28,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    paddingHorizontal: 14,
    marginBottom: 12,
    minHeight: 54,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    fontSize: 16,
    color: '#111827',
  },
  helper: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 14,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: 18,
    marginTop: 2,
  },
  linkText: {
    color: '#166534',
    fontWeight: '700',
    fontSize: 14,
    textAlign: 'center',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  errorText: {
    color: '#B91C1C',
    marginLeft: 8,
    fontWeight: '600',
    flex: 1,
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: '#166534',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.7,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  separatorText: {
    marginHorizontal: 12,
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '600',
  },
  googleButton: {
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleButtonText: {
    marginLeft: 10,
    color: '#1F2937',
    fontSize: 16,
    fontWeight: '700',
  },
  changeModeButton: {
    marginTop: 18,
    alignItems: 'center',
    paddingVertical: 4,
  },
  guestButton: {
    marginTop: 22,
    alignItems: 'center',
    paddingVertical: 10,
  },
  guestSubtitle: {
    color: '#6B7280',
    fontSize: 14,
  },
  guestTitle: {
    color: '#166534',
    fontWeight: '800',
    marginTop: 3,
    fontSize: 15,
  },
  footer: {
    marginTop: 16,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 19,
    fontSize: 12,
    paddingHorizontal: 15,
  },
});
