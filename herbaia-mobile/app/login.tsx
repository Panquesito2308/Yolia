import { login, loginWithGoogle, register, useAuth } from '@/store/authStore';

import { YoliaColors } from '@/constants/yoliaTheme';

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

  Image,

  KeyboardAvoidingView,

  Platform,

  ScrollView,

  StyleSheet,

  Text,

  TextInput,

  TouchableOpacity,

  View,

} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

// Se utiliza la paleta oficial de Yolia, sin colores de marca adicionales.

const C = {

  forest: YoliaColors.green,

  forestDeep: YoliaColors.greenDark,

  green: YoliaColors.green,

  greenLight: YoliaColors.greenLight,

  gold: YoliaColors.beige,

  cream: YoliaColors.background,

  white: YoliaColors.white,

  text: YoliaColors.text,

  muted: YoliaColors.textSecondary,

  border: YoliaColors.border,

  danger: YoliaColors.danger,

};

const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

if (!GOOGLE_WEB_CLIENT_ID) {

  console.warn('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID no está configurado.');

}

GoogleSignin.configure({

  webClientId: GOOGLE_WEB_CLIENT_ID,

  iosClientId: GOOGLE_IOS_CLIENT_ID,

  offlineAccess: false,

});

function correoValido(email: string): boolean {

  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

}


function passwordBytes(password: string): number {

  return encodeURIComponent(password).replace(/%[0-9A-F]{2}/gi, 'x').length;

}

function reglasPassword(password: string) {

  return [

    { texto: '8 caracteres o más', cumple: password.length >= 8 },

    { texto: 'Una letra mayúscula (A-Z)', cumple: /[A-ZÁÉÍÓÚÑ]/.test(password) },

    { texto: 'Una letra minúscula (a-z)', cumple: /[a-záéíóúñ]/.test(password) },

    { texto: 'Al menos un número (0-9)', cumple: /[0-9]/.test(password) },

    { texto: 'Un símbolo como @, # o !', cumple: /[^\p{L}\p{N}\s]/u.test(password) },

    { texto: 'Que no sea demasiado larga', cumple: passwordBytes(password) <= 72 },

  ];

}

function passwordValida(password: string): boolean {

  return reglasPassword(password).every(regla => regla.cumple);

}

type Campo = 'nombre' | 'correo' | 'password' | 'confirmacion';

type ErroresCampos = Partial<Record<Campo, string>>;

function validarNombre(nombre: string): string {

  const valor = nombre.trim();

  if (!valor) return 'Escribe tu nombre completo.';

  if (!/^[\p{L}\p{M}\s.'-]+$/u.test(valor)) return 'Solo se permiten letras, espacios, puntos, apóstrofes y guiones. Ej: Juan Pérez';

  if (valor.length < 3) return 'El nombre debe tener al menos 3 caracteres.';

  if (valor.length > 120) return 'El nombre no puede superar 120 caracteres.';

  return '';

}

function validarCampos(mode: 'login' | 'register', nombre: string, correo: string, password: string, confirmacion: string): ErroresCampos {

  const errores: ErroresCampos = {};

  if (mode === 'register') {

    const nombreError = validarNombre(nombre);

    if (nombreError) errores.nombre = nombreError;

  }

  if (!correo.trim()) errores.correo = 'Escribe tu correo electrónico.';

  else if (!correoValido(correo.trim().toLowerCase())) errores.correo = 'Introduce un correo electrónico válido. Ej: juan@ejemplo.com';

  if (!password) errores.password = 'Escribe tu contraseña.';

  else if (mode === 'register' && !passwordValida(password)) errores.password = passwordBytes(password) > 72 ? 'Tu contraseña es demasiado larga.' : 'Completa los requisitos de tu contraseña.';

  if (mode === 'register') {

    if (!confirmacion) errores.confirmacion = 'Confirma tu contraseña.';

    else if (password !== confirmacion) errores.confirmacion = 'Las contraseñas no coinciden.';

  }

  return errores;

}

export default function LoginScreen() {

  const router = useRouter();

  const { user, ready } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [nombre, setNombre] = useState('');

  const [correo, setCorreo] = useState('');

  const [password, setPassword] = useState('');

  const [confirmarPassword, setConfirmarPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const [googleLoading, setGoogleLoading] = useState(false);

  const [error, setError] = useState('');

const [, setErroresCampos] = useState<ErroresCampos>({});

  const [tocados, setTocados] = useState<Partial<Record<Campo, boolean>>>({});

  const [intentoEnviar, setIntentoEnviar] = useState(false);

  const [mostrarPassword, setMostrarPassword] = useState(false);

  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const bloqueado = loading || googleLoading;

  async function onSubmit() {

    if (bloqueado) return;

    const email = correo.trim().toLowerCase();

    const name = nombre.trim();

    const pass = password;

    const confirmacion = confirmarPassword;

    setError('');

    setIntentoEnviar(true);

    const errores = validarCampos(mode, name, email, pass, confirmacion);

    setErroresCampos(errores);

    if (Object.keys(errores).length > 0) return;



    try {

      setLoading(true);

      if (mode === 'register') {

        await register(name, email, pass);

      } else {

        await login(email, pass);

      }

    } catch (err) {

      setError(err instanceof Error ? err.message : mode === 'login' ? 'No se pudo iniciar sesión.' : 'No se pudo crear la cuenta.');

    } finally {

      setLoading(false);

    }

  }

  async function onGoogleLogin() {

    if (bloqueado) return;

    setError('');

    try {

      setGoogleLoading(true);

      if (Platform.OS === 'android') {

        await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

      }

      // Desvincular la selección previa antes de solicitar una cuenta.
      await GoogleSignin.signOut();

      const resultado = await GoogleSignin.signIn();

      if (!isSuccessResponse(resultado)) return;

      const idToken = resultado.data.idToken;

      if (!idToken) throw new Error('Google no devolvió un token de identidad.');

      await loginWithGoogle(idToken);

    } catch (err) {

      if (isErrorWithCode(err)) {

        if (err.code === statusCodes.IN_PROGRESS) {

          setError('Ya hay un inicio de sesión con Google en proceso.');

        } else if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {

          setError('Google Play Services no está disponible o necesita actualizarse.');

        } else {

          setError(err.message || 'No se pudo iniciar sesión con Google.');

        }

      } else {

        setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión con Google.');

      }

    } finally {

      setGoogleLoading(false);

    }

  }

  function cambiarModo() {

    setError('');

    setErroresCampos({});

    setTocados({});

    setIntentoEnviar(false);

    setNombre('');

    setPassword('');

    setConfirmarPassword('');

    setMostrarPassword(false);

    setMostrarConfirmacion(false);

    setMode(actual => actual === 'login' ? 'register' : 'login');

  }

  function actualizarCampo(campo: Campo, texto: string) {

    if (campo === 'nombre') setNombre(texto);

    if (campo === 'correo') setCorreo(texto);

    if (campo === 'password') setPassword(texto);

    if (campo === 'confirmacion') setConfirmarPassword(texto);

    if (error) setError('');

    setErroresCampos(prev => ({ ...prev, [campo]: undefined, ...(campo === 'password' ? { confirmacion: undefined } : {}) }));

  }

  function mensajeCampo(campo: Campo): string | undefined {

    // Recalcular mientras se escribe para que un error corregido desaparezca.

    if (campo === 'password' && mode === 'register') return undefined;

    if (!tocados[campo] && !intentoEnviar) {

    if (campo === 'nombre' && nombre && !/^[\p{L}\p{M}\s.'-]+$/u.test(nombre)) return validarNombre(nombre);

    if (campo === 'confirmacion' && confirmarPassword && confirmarPassword !== password) return 'Las contraseñas no coinciden.';

    return undefined;

  }

    const errores = validarCampos(mode, nombre, correo, password, confirmarPassword);

    if (campo === 'password' && mode === 'register') return undefined; // La lista comunica cada requisito

    return errores[campo];

  }

  const passwordReglas = reglasPassword(password);

  if (ready && user) return <Redirect href="/(tabs)" />;

  return (

    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <View style={styles.hero}>

            <View style={styles.heroGlowOne} />

            <View style={styles.heroGlowTwo} />

            <TouchableOpacity onPress={() => router.back()} disabled={bloqueado} style={styles.backButton} accessibilityLabel="Volver">

              <Ionicons name="arrow-back" size={22} color={C.white} />

            </TouchableOpacity>

            <View style={styles.brandRow}>

              <View style={styles.logoFrame}>

                <Image source={require('../assets/images/pwa-512x512.png')} style={styles.logoImage} resizeMode="cover" />

              </View>

              <View style={styles.brandText}>

                <Text style={styles.brandEyebrow}>BIENVENIDO A</Text>

                <Text style={styles.brandName}>Yolia<Text style={styles.brandDot}>.</Text></Text>

                <Text style={styles.brandTagline}>Conecta con la naturaleza</Text>

              </View>

            </View>

            <View style={styles.goldRule} />

            <Text style={styles.heroTitle}>{mode === 'login' ? 'Tu naturaleza,\ntu espacio.' : 'Comienza tu\ncamino natural.'}</Text>

            <Text style={styles.heroDescription}>

              {mode === 'login' ? 'Accede a tus plantas favoritas, historial y experiencias personalizadas.' : 'Crea tu cuenta y descubre todo lo que Yolia tiene para ti.'}

            </Text>

          </View>

          <View style={styles.formArea}>

            <View style={styles.formHeadingRow}>

              <View style={styles.formHeadingText}>

                <Text style={styles.formEyebrow}>{mode === 'login' ? 'QUÉ GUSTO VERTE' : 'ÚNETE A YOLIA'}</Text>

                <Text style={styles.formTitle}>{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</Text>

              </View>

              <View style={styles.formHeadingIcon}><Ionicons name={mode === 'login' ? 'leaf-outline' : 'person-add-outline'} size={22} color={C.green} /></View>

            </View>

            {mode === 'register' && (

              <Field label="Nombre completo" icon="person-outline" placeholder="Tu nombre completo" value={nombre}

                onChangeText={texto => actualizarCampo('nombre', texto)} onBlur={() => setTocados(prev => ({ ...prev, nombre: true }))}

                error={mensajeCampo('nombre')} autoCapitalize="words" editable={!bloqueado} returnKeyType="next" maxLength={120} />

            )}

            <Field label="Correo electrónico" icon="mail-outline" placeholder="ejemplo@correo.com" value={correo}

              onChangeText={texto => actualizarCampo('correo', texto)} onBlur={() => setTocados(prev => ({ ...prev, correo: true }))}

              error={mensajeCampo('correo')} autoCapitalize="none" autoCorrect={false}

              keyboardType="email-address" editable={!bloqueado} returnKeyType="next" maxLength={254} />

            <PasswordField label="Contraseña" placeholder="Ingresa tu contraseña" value={password}

              onChangeText={texto => actualizarCampo('password', texto)} onBlur={() => setTocados(prev => ({ ...prev, password: true }))}

              error={mode === 'login' ? mensajeCampo('password') : undefined}

              visible={mostrarPassword} onToggle={() => setMostrarPassword(actual => !actual)} editable={!bloqueado}

              onSubmitEditing={mode === 'login' ? () => void onSubmit() : undefined} />

            {mode === 'register' && (

              <>

                <View style={styles.rulesBox}>

                  <Text style={styles.passwordExample}>Por ejemplo: <Text style={styles.exampleStrong}>PlantaVerde2026!</Text></Text>

                  <Text style={styles.exampleTip}>Crea una contraseña diferente a la del ejemplo.</Text>

                  <Text style={styles.rulesTitle}>Tu contraseña debe tener:</Text>

                  {passwordReglas.map(regla => (

                    <View key={regla.texto} style={styles.ruleRow}>

                      <Ionicons name={regla.cumple ? 'checkmark-circle' : 'ellipse-outline'} size={17}

                        color={regla.cumple ? C.green : (intentoEnviar ? C.danger : C.muted)} />

                      <Text style={[styles.ruleText, regla.cumple && styles.ruleSuccess,

                        intentoEnviar && !regla.cumple && styles.ruleError]}>{regla.texto}</Text>

                    </View>

                  ))}

                </View>

                <PasswordField label="Confirmar contraseña" placeholder="Repite tu contraseña" value={confirmarPassword}

                  onChangeText={texto => actualizarCampo('confirmacion', texto)}

                  onBlur={() => setTocados(prev => ({ ...prev, confirmacion: true }))}

                  error={mensajeCampo('confirmacion')}

                  visible={mostrarConfirmacion} onToggle={() => setMostrarConfirmacion(actual => !actual)}

                  editable={!bloqueado} onSubmitEditing={() => void onSubmit()} />

                {!!confirmarPassword && !mensajeCampo('confirmacion') && password === confirmarPassword && (

                  <Text style={styles.matchText}><Ionicons name="checkmark-circle" size={15} color={C.green} /> Las contraseñas coinciden</Text>

                )}

              </>

            )}

            {mode === 'login' && (

              <TouchableOpacity disabled={bloqueado} onPress={() => { setError(''); router.push('/forgot-password'); }} style={styles.forgotButton}>

                <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>

              </TouchableOpacity>

            )}

            {!!error && (

              <View style={styles.errorBox}>

                <Ionicons name="alert-circle-outline" size={19} color={C.danger} />

                <Text style={styles.errorText}>{error}</Text>

              </View>

            )}

            <TouchableOpacity activeOpacity={0.86} onPress={() => void onSubmit()} disabled={bloqueado}

              style={[styles.primaryButton, bloqueado && styles.disabledButton]}>

              {loading ? <ActivityIndicator color={C.white} /> : (

                <><Text style={styles.primaryButtonText}>{mode === 'login' ? 'Entrar a Yolia' : 'Crear mi cuenta'}</Text><Ionicons name="arrow-forward" size={19} color={C.white} /></>

              )}

            </TouchableOpacity>

            <View style={styles.separator}>

              <View style={styles.separatorLine} /><Text style={styles.separatorText}>o continúa con</Text><View style={styles.separatorLine} />

            </View>

            <TouchableOpacity activeOpacity={0.8} onPress={() => void onGoogleLogin()} disabled={bloqueado}

              style={[styles.googleButton, bloqueado && styles.disabledButton]}>

              {googleLoading ? <ActivityIndicator color={C.green} /> : (

                <><Ionicons name="logo-google" size={21} color={C.text} /><Text style={styles.googleButtonText}>Continuar con Google</Text></>

              )}

            </TouchableOpacity>

            <TouchableOpacity onPress={cambiarModo} disabled={bloqueado} style={styles.changeModeButton}>

              <Text style={styles.changeModeText}>{mode === 'login' ? '¿Aún no tienes una cuenta? ' : '¿Ya tienes una cuenta? '}

                <Text style={styles.changeModeLink}>{mode === 'login' ? 'Regístrate' : 'Inicia sesión'}</Text>

              </Text>

            </TouchableOpacity>

            <View style={styles.guestDivider} />

            <TouchableOpacity onPress={() => router.replace('/(tabs)')} disabled={bloqueado} style={styles.guestButton}>

              <Ionicons name="compass-outline" size={18} color={C.green} />

              <Text style={styles.guestText}>Explorar como invitado</Text>

              <Ionicons name="chevron-forward" size={17} color={C.green} />

            </TouchableOpacity>

            <Text style={styles.footer}>Al utilizar Yolia aceptas nuestros términos de uso y aviso de privacidad.</Text>

          </View>

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>

  );

}

type CampoProps = ComponentProps<typeof TextInput> & { label: string; error?: string };

function Field({ label, icon, error, ...props }: CampoProps & { icon: keyof typeof Ionicons.glyphMap }) {

  return (

    <View style={styles.fieldGroup}>

      <Text style={styles.fieldLabel}>{label}</Text>

      <View style={[styles.inputContainer, !!error && styles.inputError]}>

        <Ionicons name={icon} size={19} color={error ? C.danger : C.green} />

        <TextInput placeholderTextColor={C.muted} style={styles.input} {...props} />

      </View>

      {!!error && <Text style={styles.fieldError}><Ionicons name="alert-circle-outline" size={13} color={C.danger} /> {error}</Text>}

    </View>

  );

}

function PasswordField({ label, visible, onToggle, error, ...props }: CampoProps & {

  visible: boolean; onToggle: () => void;

}) {

  return (

    <View style={styles.fieldGroup}>

      <Text style={styles.fieldLabel}>{label}</Text>

      <View style={[styles.inputContainer, !!error && styles.inputError]}>

        <Ionicons name="lock-closed-outline" size={19} color={error ? C.danger : C.green} />

        <TextInput placeholderTextColor={C.muted} secureTextEntry={!visible} autoCapitalize="none"

          autoCorrect={false} style={styles.input} {...props} />

        <TouchableOpacity onPress={onToggle} hitSlop={10} accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}>

          <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={21} color={C.muted} />

        </TouchableOpacity>

      </View>

      {!!error && <Text style={styles.fieldError}><Ionicons name="alert-circle-outline" size={13} color={C.danger} /> {error}</Text>}

    </View>

  );

}

const styles = StyleSheet.create({

  flex: { flex: 1 },

  screen: { flex: 1, backgroundColor: C.cream },

  scroll: { flexGrow: 1 },

  hero: { backgroundColor: C.forestDeep, paddingHorizontal: 27, paddingTop: 15, paddingBottom: 35, overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },

  heroGlowOne: { position: 'absolute', width: 235, height: 235, borderRadius: 120, backgroundColor: 'rgba(110,139,116,0.22)', right: -90, top: -75 },

  heroGlowTwo: { position: 'absolute', width: 140, height: 140, borderRadius: 70, borderWidth: 1, borderColor: 'rgba(198,192,179,0.25)', right: -45, bottom: -60 },

  backButton: { width: 37, height: 37, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center', marginBottom: 19 },

  brandRow: { flexDirection: 'row', alignItems: 'center' },

  logoFrame: { width: 78, height: 78, borderRadius: 21, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(198,192,179,0.45)', backgroundColor: C.forest },

  logoImage: { width: '100%', height: '100%' },

  brandText: { marginLeft: 16, flex: 1 },

  brandEyebrow: { color: YoliaColors.beige, fontSize: 10, fontWeight: '800', letterSpacing: 2.4 },

  brandName: { color: C.white, fontSize: 35, fontWeight: '900', letterSpacing: -1.3, lineHeight: 42 },

  brandDot: { color: C.gold },

  brandTagline: { color: YoliaColors.greenLight, fontSize: 12, marginTop: 1 },

  goldRule: { width: 43, height: 3, borderRadius: 4, backgroundColor: C.gold, marginTop: 27, marginBottom: 13 },

  heroTitle: { color: C.white, fontSize: 28, lineHeight: 34, fontWeight: '900', letterSpacing: -0.5 },

  heroDescription: { color: YoliaColors.greenLight, fontSize: 13, lineHeight: 20, marginTop: 9, maxWidth: 320 },

  formArea: { paddingHorizontal: 25, paddingTop: 27, paddingBottom: 34 },

  formHeadingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },

  formHeadingText: { flex: 1 },

  formEyebrow: { fontSize: 10, letterSpacing: 2, fontWeight: '800', color: C.green },

  formTitle: { fontSize: 25, fontWeight: '900', color: C.text, marginTop: 5 },

  formHeadingIcon: { width: 43, height: 43, borderRadius: 15, backgroundColor: C.greenLight, alignItems: 'center', justifyContent: 'center' },

  fieldGroup: { marginBottom: 15 },

  fieldLabel: { color: C.text, fontSize: 13, fontWeight: '700', marginBottom: 8 },

  inputContainer: { flexDirection: 'row', alignItems: 'center', minHeight: 54, borderWidth: 1, borderColor: C.border, borderRadius: 15, backgroundColor: C.white, paddingHorizontal: 15 },

  input: { flex: 1, color: C.text, fontSize: 15, paddingHorizontal: 12, paddingVertical: 12 },

  helper: { color: C.muted, fontSize: 12, marginTop: -6, marginBottom: 15 },

  inputError: { borderColor: C.danger, borderWidth: 1.5 },

  fieldError: { color: C.danger, fontSize: 12, marginTop: 6, lineHeight: 18 },

  rulesBox: { backgroundColor: C.greenLight, borderRadius: 14, padding: 14, marginTop: -3, marginBottom: 18 },

  passwordExample: { color: C.text, fontSize: 12, marginBottom: 3 },

  exampleStrong: { color: C.green, fontWeight: '800' },

  exampleTip: { color: C.muted, fontSize: 11, marginBottom: 12 },

  rulesTitle: { color: C.text, fontWeight: '700', fontSize: 12, marginBottom: 9 },

  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },

  ruleText: { color: C.muted, fontSize: 12, flex: 1 },

  ruleSuccess: { color: C.green, fontWeight: '700' },

  ruleError: { color: C.danger },

  matchText: { color: C.green, fontSize: 12, fontWeight: '700', marginTop: -8, marginBottom: 16 },

  forgotButton: { alignSelf: 'flex-end', marginTop: 1, marginBottom: 19 },

  forgotText: { color: C.green, fontSize: 13, fontWeight: '700' },

  errorBox: { backgroundColor: YoliaColors.beigeLight, borderRadius: 13, padding: 13, marginBottom: 14, flexDirection: 'row', alignItems: 'flex-start' },

  errorText: { color: C.danger, flex: 1, fontSize: 13, lineHeight: 19, marginLeft: 8 },

  primaryButton: { minHeight: 56, borderRadius: 16, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },

  primaryButtonText: { color: C.white, fontSize: 15, fontWeight: '800' },

  disabledButton: { opacity: 0.6 },

  separator: { flexDirection: 'row', alignItems: 'center', marginVertical: 22 },

  separatorLine: { height: 1, backgroundColor: C.border, flex: 1 },

  separatorText: { color: C.muted, fontSize: 12, marginHorizontal: 12 },

  googleButton: { minHeight: 54, borderRadius: 16, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },

  googleButtonText: { color: C.text, fontWeight: '700', fontSize: 14 },

  changeModeButton: { paddingVertical: 18, alignItems: 'center' },

  changeModeText: { color: C.muted, fontSize: 13, textAlign: 'center' },

  changeModeLink: { color: C.green, fontWeight: '800' },

  guestDivider: { height: 1, backgroundColor: C.border, marginTop: 2, marginBottom: 8 },

  guestButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },

  guestText: { color: C.green, fontSize: 13, fontWeight: '800' },

  footer: { color: C.muted, textAlign: 'center', fontSize: 11, lineHeight: 17, marginTop: 15, paddingHorizontal: 15 },

});
