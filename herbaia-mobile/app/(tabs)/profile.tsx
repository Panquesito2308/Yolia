import { YoliaColors } from '@/constants/yoliaTheme';
import { API_URL } from '@/services/apiUrl';
import { logout, refreshAuthUser, useAuth } from '@/store/authStore';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

/*
|--------------------------------------------------------------------------
| CONFIGURACIÓN
|--------------------------------------------------------------------------
*/

const PREMIUM_URL = 'https://yolia.net/premium';

/*
|--------------------------------------------------------------------------
| OBTENER AVATAR
|--------------------------------------------------------------------------
*/

function obtenerAvatar(avatar?: string | null) {
  if (!avatar) {
    return null;
  }

  if (
    avatar.startsWith('http://') ||
    avatar.startsWith('https://')
  ) {
    return avatar;
  }

  return `${API_URL}/uploads/${avatar}`;
}

/*
|--------------------------------------------------------------------------
| NOMBRE DEL ROL
|--------------------------------------------------------------------------
*/

function obtenerNombreRol(rol?: string) {
  switch (rol?.toLowerCase()) {
    case 'admin':
      return 'Administrador';

    case 'investigador':
      return 'Investigador';

    default:
      return 'Usuario';
  }
}

/*
|--------------------------------------------------------------------------
| ICONO DEL ROL
|--------------------------------------------------------------------------
*/

function obtenerIconoRol(
  rol?: string
): keyof typeof Ionicons.glyphMap {
  switch (rol?.toLowerCase()) {
    case 'admin':
      return 'shield-checkmark';

    case 'investigador':
      return 'flask';

    default:
      return 'person';
  }
}

/*
|--------------------------------------------------------------------------
| PERFIL
|--------------------------------------------------------------------------
*/

export default function ProfileScreen() {
  const router = useRouter();

  const { user, ready } = useAuth();

  const [leaving, setLeaving] =
    useState(false);

  const [actualizandoPremium, setActualizandoPremium] =
    useState(false);

  const [errorAvatar, setErrorAvatar] =
    useState(false);

  /*
  |--------------------------------------------------------------------------
  | CERRAR SESIÓN
  |--------------------------------------------------------------------------
  */

  async function actualizarEstadoPremium() {
    if (actualizandoPremium) return;

    try {
      setActualizandoPremium(true);
      const usuario = await refreshAuthUser();
      const esPremium = usuario.es_premium === true || usuario.premium === true;

      Alert.alert(
        'Estado de suscripción',
        esPremium
          ? '¡Tu suscripción Yolia Premium está activa!'
          : 'Tu cuenta todavía tiene el plan gratuito.'
      );
    } catch (error) {
      console.warn('No se pudo actualizar Premium:', error);
      Alert.alert(
        'Error',
        'No fue posible actualizar tu suscripción. Inténtalo nuevamente.'
      );
    } finally {
      setActualizandoPremium(false);
    }
  }

  async function onLogout() {
    if (leaving) {
      return;
    }

    Alert.alert(
      'Cerrar sesión',
      '¿Quieres cerrar tu sesión en Yolia?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cerrar sesión',
          style: 'destructive',

          onPress: async () => {
            try {
              setLeaving(true);

              await logout();

              router.replace('/login');
            } finally {
              setLeaving(false);
            }
          },
        },
      ]
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ABRIR PREMIUM EN LA WEB
  |--------------------------------------------------------------------------
  */

  async function abrirPremium() {
    try {
      const compatible =
        await Linking.canOpenURL(
          PREMIUM_URL
        );

      if (!compatible) {
        Alert.alert(
          'No se pudo abrir el sitio',
          'Visita yolia.net/premium desde tu navegador.'
        );

        return;
      }

      await Linking.openURL(
        PREMIUM_URL
      );
    } catch {
      Alert.alert(
        'No se pudo abrir el sitio',
        'Visita yolia.net/premium desde tu navegador.'
      );
    }
  }

  /*
  |--------------------------------------------------------------------------
  | CARGANDO SESIÓN
  |--------------------------------------------------------------------------
  */

  if (!ready) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor:
            YoliaColors.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator
          size="large"
          color={YoliaColors.green}
        />

        <Text
          style={{
            marginTop: 12,
            color:
              YoliaColors.textSecondary,
            fontSize: 13,
          }}
        >
          Cargando perfil...
        </Text>
      </SafeAreaView>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | USUARIO INVITADO
  |--------------------------------------------------------------------------
  */

  if (!user) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor:
            YoliaColors.background,
        }}
      >
        <View
          style={{
            paddingHorizontal: 20,
            paddingTop: 12,
          }}
        >
          <Text
            style={{
              color: YoliaColors.green,
              fontSize: 13,
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: 1.2,
            }}
          >
            Yolia
          </Text>

          <Text
            style={{
              marginTop: 4,
              color: YoliaColors.text,
              fontSize: 30,
              lineHeight: 36,
              fontWeight: '900',
            }}
          >
            Mi perfil
          </Text>

          <Text
            style={{
              marginTop: 5,
              color:
                YoliaColors.textSecondary,
              fontSize: 13,
            }}
          >
            Tu espacio personal dentro de Yolia.
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 28,
            paddingBottom: 110,
          }}
        >
          <View
            style={{
              width: 100,
              height: 100,
              borderRadius: 32,
              backgroundColor:
                YoliaColors.greenLight,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: 66,
                height: 66,
                borderRadius: 23,
                backgroundColor:
                  YoliaColors.white,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="person-outline"
                size={34}
                color={YoliaColors.green}
              />
            </View>
          </View>

          <Text
            style={{
              marginTop: 24,
              color: YoliaColors.text,
              fontSize: 23,
              fontWeight: '900',
              textAlign: 'center',
            }}
          >
            Tu espacio en Yolia
          </Text>

          <Text
            style={{
              marginTop: 9,
              maxWidth: 325,
              color:
                YoliaColors.textSecondary,
              fontSize: 14,
              lineHeight: 21,
              textAlign: 'center',
            }}
          >
            Inicia sesión para acceder a tu
            perfil, favoritos, historial y
            demás funciones personales.
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              router.push('/login')
            }
            style={{
              width: '100%',
              minHeight: 53,
              marginTop: 26,
              borderRadius: 17,
              backgroundColor:
                YoliaColors.green,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons
              name="log-in-outline"
              size={19}
              color={YoliaColors.white}
            />

            <Text
              style={{
                marginLeft: 8,
                color: YoliaColors.white,
                fontSize: 14,
                fontWeight: '800',
              }}
            >
              Iniciar sesión
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() =>
              router.replace('/(tabs)')
            }
            style={{
              marginTop: 12,
              padding: 10,
            }}
          >
            <Text
              style={{
                color: YoliaColors.green,
                fontSize: 13,
                fontWeight: '700',
              }}
            >
              Continuar como invitado
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | DATOS DEL USUARIO
  |--------------------------------------------------------------------------
  */

  const avatar =
    obtenerAvatar(user.avatar);

  const nombreRol =
    obtenerNombreRol(user.rol);

  const iconoRol =
    obtenerIconoRol(user.rol);

  /*
  |--------------------------------------------------------------------------
  | PREMIUM
  |--------------------------------------------------------------------------
  |
  | La suscripción NO se compra desde la app.
  |
  | La app únicamente consulta el estado de
  | Premium que devuelve la cuenta/API.
  |
  | La contratación se realiza en:
  | https://yolia.net/premium
  |
  */

  const premium =
    Boolean(
      user.es_premium ??
        user.premium
    );

  /*
  |--------------------------------------------------------------------------
  | RENDER
  |--------------------------------------------------------------------------
  */

  return (
    <SafeAreaView
      edges={[
        'top',
        'left',
        'right',
      ]}
      style={{
        flex: 1,
        backgroundColor:
          YoliaColors.background,
      }}
    >
      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 135,
        }}
      >
        {/*
        |--------------------------------------------------------------------------
        | HEADER
        |--------------------------------------------------------------------------
        */}

        <View>
          <Text
            style={{
              color: YoliaColors.green,
              fontSize: 13,
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: 1.2,
            }}
          >
            Yolia
          </Text>

          <Text
            style={{
              marginTop: 4,
              color: YoliaColors.text,
              fontSize: 30,
              lineHeight: 36,
              fontWeight: '900',
            }}
          >
            Mi perfil
          </Text>

          <Text
            style={{
              marginTop: 5,
              color:
                YoliaColors.textSecondary,
              fontSize: 13,
            }}
          >
            Administra tu cuenta y consulta tu plan.
          </Text>
        </View>

        {/*
        |--------------------------------------------------------------------------
        | TARJETA PRINCIPAL DEL USUARIO
        |--------------------------------------------------------------------------
        */}

        <View
          style={{
            marginTop: 22,
            backgroundColor:
              YoliaColors.green,
            borderRadius: 25,
            padding: 20,
            overflow: 'hidden',

            shadowColor:
              YoliaColors.greenDark,
            shadowOpacity: 0.12,
            shadowRadius: 10,
            shadowOffset: {
              width: 0,
              height: 4,
            },

            elevation: 3,
          }}
        >
          {/*
          | DECORACIÓN
          */}

          <View
            style={{
              position: 'absolute',
              width: 150,
              height: 150,
              borderRadius: 75,
              backgroundColor:
                'rgba(255,255,255,0.06)',
              right: -55,
              top: -65,
            }}
          />

          <View
            style={{
              position: 'absolute',
              width: 90,
              height: 90,
              borderRadius: 45,
              backgroundColor:
                'rgba(255,255,255,0.04)',
              right: 30,
              bottom: -50,
            }}
          />

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            {/*
            |--------------------------------------------------------------------------
            | AVATAR
            |--------------------------------------------------------------------------
            */}

            <View
              style={{
                width: 78,
                height: 78,
                borderRadius: 25,
                backgroundColor:
                  YoliaColors.white,
                justifyContent: 'center',
                alignItems: 'center',
                overflow: 'hidden',
                borderWidth: 3,
                borderColor:
                  'rgba(255,255,255,0.35)',
              }}
            >
              {avatar &&
              !errorAvatar ? (
                <Image
                  source={{
                    uri: avatar,
                  }}
                  onError={() =>
                    setErrorAvatar(true)
                  }
                  style={{
                    width: '100%',
                    height: '100%',
                  }}
                  resizeMode="cover"
                />
              ) : (
                <Ionicons
                  name="person"
                  size={34}
                  color={
                    YoliaColors.green
                  }
                />
              )}
            </View>

            {/*
            |--------------------------------------------------------------------------
            | NOMBRE Y CUENTA
            |--------------------------------------------------------------------------
            */}

            <View
              style={{
                flex: 1,
                marginLeft: 15,
              }}
            >
              <Text
                numberOfLines={2}
                style={{
                  color:
                    YoliaColors.white,
                  fontSize: 20,
                  lineHeight: 25,
                  fontWeight: '900',
                }}
              >
                {user.nombre}
              </Text>

              <Text
                numberOfLines={1}
                style={{
                  marginTop: 4,
                  color: '#E7ECE8',
                  fontSize: 11,
                }}
              >
                {user.email ||
                  user.correo}
              </Text>

              <View
                style={{
                  marginTop: 10,
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 6,
                }}
              >
                {/*
                | ROL
                */}

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 9,
                    paddingVertical: 5,
                    borderRadius: 50,
                    backgroundColor:
                      'rgba(255,255,255,0.14)',
                  }}
                >
                  <Ionicons
                    name={iconoRol}
                    size={12}
                    color={
                      YoliaColors.white
                    }
                  />

                  <Text
                    style={{
                      marginLeft: 5,
                      color:
                        YoliaColors.white,
                      fontSize: 9,
                      fontWeight: '700',
                    }}
                  >
                    {nombreRol}
                  </Text>
                </View>

                {/*
                | PLAN
                */}

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 9,
                    paddingVertical: 5,
                    borderRadius: 50,

                    backgroundColor: premium
                      ? '#E5C07B'
                      : 'rgba(255,255,255,0.14)',
                  }}
                >
                  <Ionicons
                    name={
                      premium
                        ? 'diamond'
                        : 'leaf-outline'
                    }
                    size={11}
                    color={
                      premium
                        ? YoliaColors.greenDark
                        : YoliaColors.white
                    }
                  />

                  <Text
                    style={{
                      marginLeft: 5,
                      color: premium
                        ? YoliaColors.greenDark
                        : YoliaColors.white,
                      fontSize: 9,
                      fontWeight: '700',
                    }}
                  >
                    {premium
                      ? 'Premium'
                      : 'Plan gratuito'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/*
        |--------------------------------------------------------------------------
        | INFORMACIÓN PERSONAL
        |--------------------------------------------------------------------------
        */}

        <SectionTitle
          title="Información personal"
          subtitle="Datos de tu cuenta"
        />

        <View
          style={{
            backgroundColor:
              YoliaColors.white,
            borderRadius: 20,
            borderWidth: 1,
            borderColor:
              YoliaColors.border,
            overflow: 'hidden',
          }}
        >
          <InfoRow
            icon="mail-outline"
            title="Correo"
            value={
              user.email ||
              user.correo ||
              'No registrado'
            }
          />

          <Divider />

          <InfoRow
            icon="call-outline"
            title="Teléfono"
            value={
              user.telefono ||
              'No registrado'
            }
          />

          <Divider />

          <InfoRow
            icon="shield-checkmark-outline"
            title="Tipo de cuenta"
            value={nombreRol}
          />
        </View>

        {/*
        |--------------------------------------------------------------------------
        | MI YOLIA
        |--------------------------------------------------------------------------
        */}

        <SectionTitle
          title="Mi Yolia"
          subtitle="Tu actividad guardada"
        />

        <View
          style={{
            backgroundColor:
              YoliaColors.white,
            borderRadius: 20,
            borderWidth: 1,
            borderColor:
              YoliaColors.border,
            overflow: 'hidden',
          }}
        >
          <MenuRow
            icon="heart-outline"
            title="Mis favoritos"
            subtitle="Plantas que has guardado"
            onPress={() =>
              router.push(
                '/(tabs)/favorites'
              )
            }
          />

          <Divider />

          <MenuRow
            icon="time-outline"
            title="Mi historial"
            subtitle="Consulta tu actividad reciente"
            onPress={() =>
              router.push(
                '/(tabs)/history'
              )
            }
          />
        </View>

        {/*
        |--------------------------------------------------------------------------
        | CUENTA
        |--------------------------------------------------------------------------
        */}

        <SectionTitle
          title="Cuenta"
          subtitle="Administra tus datos"
        />

        <View
          style={{
            backgroundColor:
              YoliaColors.white,
            borderRadius: 20,
            borderWidth: 1,
            borderColor:
              YoliaColors.border,
            overflow: 'hidden',
          }}
        >
          <MenuRow
            icon="create-outline"
            title="Editar perfil"
            subtitle="Nombre, correo, teléfono y foto"
            onPress={() => {
              router.push(
                '/edit-profile'
              );
            }}
          />

          <Divider />

          <MenuRow
            icon="key-outline"
            title="Cambiar contraseña"
            subtitle="Actualiza la seguridad de tu cuenta"
            onPress={() => {
              router.push(
                '/change-password'
              );
            }}
          />
        </View>

        {/*
        |--------------------------------------------------------------------------
        | MI PLAN
        |--------------------------------------------------------------------------
        */}

        <SectionTitle
          title="Mi plan"
          subtitle="Estado de tu cuenta Yolia"
        />

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => void actualizarEstadoPremium()}
          disabled={actualizandoPremium}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 12,
            marginBottom: 12,
            borderRadius: 14,
            backgroundColor: YoliaColors.greenLight,
          }}
        >
          {actualizandoPremium ? (
            <ActivityIndicator size="small" color={YoliaColors.green} />
          ) : (
            <Ionicons name="refresh-outline" size={18} color={YoliaColors.green} />
          )}
          <Text
            style={{
              marginLeft: 8,
              fontSize: 12,
              fontWeight: '800',
              color: YoliaColors.greenDark,
            }}
          >
            {actualizandoPremium
              ? 'Actualizando suscripción...'
              : 'Actualizar estado Premium'}
          </Text>
        </TouchableOpacity>

        {premium ? (
          /*
          |--------------------------------------------------------------------------
          | PREMIUM ACTIVO
          |--------------------------------------------------------------------------
          */

          <View
            style={{
              borderRadius: 22,
              backgroundColor:
                YoliaColors.greenDark,
              padding: 18,
              overflow: 'hidden',
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            {/*
            | DECORACIÓN
            */}

            <View
              style={{
                position: 'absolute',
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor:
                  'rgba(255,255,255,0.05)',
                right: -35,
                top: -45,
              }}
            />

            {/*
            | ICONO
            */}

            <View
              style={{
                width: 53,
                height: 53,
                borderRadius: 17,
                backgroundColor:
                  '#E5C07B',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="diamond"
                size={23}
                color={
                  YoliaColors.greenDark
                }
              />
            </View>

            {/*
            | INFORMACIÓN
            */}

            <View
              style={{
                flex: 1,
                marginLeft: 14,
              }}
            >
              <Text
                style={{
                  color:
                    YoliaColors.white,
                  fontSize: 16,
                  fontWeight: '900',
                }}
              >
                Yolia Premium
              </Text>

              <Text
                style={{
                  marginTop: 3,
                  color: '#DADFD9',
                  fontSize: 11,
                  lineHeight: 16,
                }}
              >
                Tu suscripción Premium está activa.
              </Text>
            </View>

            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 12,
                backgroundColor:
                  'rgba(255,255,255,0.12)',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="checkmark"
                size={19}
                color={
                  YoliaColors.white
                }
              />
            </View>
          </View>
        ) : (
          /*
          |--------------------------------------------------------------------------
          | PLAN GRATUITO
          |--------------------------------------------------------------------------
          */

          <View
            style={{
              borderRadius: 22,
              backgroundColor:
                YoliaColors.white,
              borderWidth: 1,
              borderColor:
                YoliaColors.border,
              overflow: 'hidden',
            }}
          >
            {/*
            |--------------------------------------------------------------------------
            | PLAN ACTUAL
            |--------------------------------------------------------------------------
            */}

            <View
              style={{
                padding: 17,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 16,
                  backgroundColor:
                    YoliaColors.greenLight,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="leaf-outline"
                  size={21}
                  color={
                    YoliaColors.green
                  }
                />
              </View>

              <View
                style={{
                  flex: 1,
                  marginLeft: 13,
                }}
              >
                <Text
                  style={{
                    color:
                      YoliaColors.text,
                    fontSize: 15,
                    fontWeight: '900',
                  }}
                >
                  Plan gratuito
                </Text>

                <Text
                  style={{
                    marginTop: 3,
                    color:
                      YoliaColors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  Actualmente utilizas Yolia Free
                </Text>
              </View>

              <View
                style={{
                  paddingHorizontal: 9,
                  paddingVertical: 5,
                  borderRadius: 50,
                  backgroundColor:
                    YoliaColors.greenLight,
                }}
              >
                <Text
                  style={{
                    color:
                      YoliaColors.greenDark,
                    fontSize: 9,
                    fontWeight: '800',
                  }}
                >
                  FREE
                </Text>
              </View>
            </View>

            {/*
            |--------------------------------------------------------------------------
            | DIVISOR
            |--------------------------------------------------------------------------
            */}

            <View
              style={{
                height: 1,
                backgroundColor:
                  YoliaColors.border,
                marginHorizontal: 17,
              }}
            />

            {/*
            |--------------------------------------------------------------------------
            | INFORMACIÓN PREMIUM
            |--------------------------------------------------------------------------
            */}

            <View
              style={{
                padding: 17,
                backgroundColor:
                  YoliaColors.beigeLight,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 13,
                    backgroundColor:
                      '#E5C07B',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="diamond"
                    size={18}
                    color={
                      YoliaColors.greenDark
                    }
                  />
                </View>

                <View
                  style={{
                    flex: 1,
                    marginLeft: 11,
                  }}
                >
                  <Text
                    style={{
                      color:
                        YoliaColors.greenDark,
                      fontSize: 13,
                      fontWeight: '900',
                    }}
                  >
                    Yolia Premium
                  </Text>

                  <Text
                    style={{
                      marginTop: 4,
                      color:
                        YoliaColors.textSecondary,
                      fontSize: 10,
                      lineHeight: 16,
                    }}
                  >
                    Mejora tu cuenta desde nuestro
                    sitio web y disfruta de todos
                    los beneficios de Yolia.
                  </Text>
                </View>
              </View>

              {/*
              |--------------------------------------------------------------------------
              | BENEFICIOS
              |--------------------------------------------------------------------------
              */}

              <View
                style={{
                  marginTop: 15,
                  gap: 8,
                }}
              >
                <PremiumBenefit
                  icon="scan-outline"
                  text="Escaneos ilimitados"
                />

                <PremiumBenefit
                  icon="ban-outline"
                  text="Experiencia sin anuncios"
                />

                <PremiumBenefit
                  icon="sparkles-outline"
                  text="Funciones inteligentes de Yolia"
                />
              </View>

              {/*
              |--------------------------------------------------------------------------
              | INFORMACIÓN DEL SITIO WEB
              |--------------------------------------------------------------------------
              */}

              <View
                style={{
                  marginTop: 15,
                  paddingHorizontal: 12,
                  paddingVertical: 11,
                  borderRadius: 13,
                  backgroundColor:
                    YoliaColors.white,
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor:
                    YoliaColors.border,
                }}
              >
                <View
                  style={{
                    width: 31,
                    height: 31,
                    borderRadius: 10,
                    backgroundColor:
                      YoliaColors.greenLight,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="globe-outline"
                    size={16}
                    color={
                      YoliaColors.green
                    }
                  />
                </View>

                <View
                  style={{
                    flex: 1,
                    marginLeft: 9,
                  }}
                >
                  <Text
                    style={{
                      color:
                        YoliaColors.text,
                      fontSize: 10,
                      fontWeight: '800',
                    }}
                  >
                    Disponible en yolia.net
                  </Text>

                  <Text
                    style={{
                      marginTop: 2,
                      color:
                        YoliaColors.textSecondary,
                      fontSize: 9,
                      lineHeight: 13,
                    }}
                  >
                    Las suscripciones Premium se
                    gestionan desde nuestro sitio web.
                  </Text>
                </View>
              </View>

              {/*
              |--------------------------------------------------------------------------
              | BOTÓN IR A PREMIUM
              |--------------------------------------------------------------------------
              */}

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  void abrirPremium()
                }
                style={{
                  marginTop: 12,
                  minHeight: 49,
                  borderRadius: 14,
                  backgroundColor:
                    YoliaColors.green,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 15,
                }}
              >
                <Ionicons
                  name="diamond-outline"
                  size={17}
                  color={
                    YoliaColors.white
                  }
                />

                <Text
                  style={{
                    marginLeft: 8,
                    color:
                      YoliaColors.white,
                    fontSize: 12,
                    fontWeight: '800',
                  }}
                >
                  Conocer Yolia Premium
                </Text>

                <Ionicons
                  name="open-outline"
                  size={14}
                  color={
                    YoliaColors.white
                  }
                  style={{
                    marginLeft: 8,
                  }}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/*
        |--------------------------------------------------------------------------
        | CERRAR SESIÓN
        |--------------------------------------------------------------------------
        */}

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            void onLogout()
          }
          disabled={leaving}
          style={{
            marginTop: 20,
            minHeight: 53,
            borderRadius: 17,
            backgroundColor:
              YoliaColors.white,
            borderWidth: 1,
            borderColor: '#E9CACA',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {leaving ? (
            <ActivityIndicator
              color={
                YoliaColors.danger
              }
            />
          ) : (
            <>
              <Ionicons
                name="log-out-outline"
                size={19}
                color={
                  YoliaColors.danger
                }
              />

              <Text
                style={{
                  marginLeft: 7,
                  color:
                    YoliaColors.danger,
                  fontSize: 13,
                  fontWeight: '800',
                }}
              >
                Cerrar sesión
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/*
        |--------------------------------------------------------------------------
        | VERSIÓN
        |--------------------------------------------------------------------------
        */}

        <View
          style={{
            marginTop: 25,
            alignItems: 'center',
          }}
        >
          <Ionicons
            name="leaf-outline"
            size={17}
            color={
              YoliaColors.greenSoft
            }
          />

          <Text
            style={{
              marginTop: 5,
              color: '#A09C96',
              fontSize: 10,
              lineHeight: 16,
              textAlign: 'center',
            }}
          >
            Yolia{'\n'}
            Versión 1.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/*
|--------------------------------------------------------------------------
| TÍTULO DE SECCIÓN
|--------------------------------------------------------------------------
*/

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View
      style={{
        marginTop: 27,
        marginBottom: 10,
        marginLeft: 3,
      }}
    >
      <Text
        style={{
          color: YoliaColors.text,
          fontSize: 16,
          fontWeight: '800',
        }}
      >
        {title}
      </Text>

      {subtitle ? (
        <Text
          style={{
            marginTop: 2,
            color:
              YoliaColors.textSecondary,
            fontSize: 10,
          }}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

/*
|--------------------------------------------------------------------------
| FILA DE INFORMACIÓN
|--------------------------------------------------------------------------
*/

function InfoRow({
  icon,
  title,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value: string;
}) {
  return (
    <View
      style={{
        minHeight: 69,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 12,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 13,
          backgroundColor:
            YoliaColors.greenLight,
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 12,
        }}
      >
        <Ionicons
          name={icon}
          size={18}
          color={YoliaColors.green}
        />
      </View>

      <View
        style={{
          flex: 1,
        }}
      >
        <Text
          style={{
            color:
              YoliaColors.textSecondary,
            fontSize: 10,
          }}
        >
          {title}
        </Text>

        <Text
          numberOfLines={2}
          style={{
            marginTop: 2,
            color: YoliaColors.text,
            fontSize: 13,
            fontWeight: '700',
          }}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

/*
|--------------------------------------------------------------------------
| OPCIÓN DE MENÚ
|--------------------------------------------------------------------------
*/

function MenuRow({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={{
        minHeight: 72,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 12,
      }}
    >
      <View
        style={{
          width: 42,
          height: 42,
          borderRadius: 14,
          backgroundColor:
            YoliaColors.greenLight,
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 12,
        }}
      >
        <Ionicons
          name={icon}
          size={19}
          color={YoliaColors.green}
        />
      </View>

      <View
        style={{
          flex: 1,
        }}
      >
        <Text
          style={{
            color: YoliaColors.text,
            fontSize: 13,
            fontWeight: '800',
          }}
        >
          {title}
        </Text>

        <Text
          numberOfLines={1}
          style={{
            marginTop: 3,
            color:
              YoliaColors.textSecondary,
            fontSize: 10,
          }}
        >
          {subtitle}
        </Text>
      </View>

      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: 10,
          backgroundColor:
            YoliaColors.beigeLight,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Ionicons
          name="chevron-forward"
          size={15}
          color={
            YoliaColors.greenSoft
          }
        />
      </View>
    </TouchableOpacity>
  );
}

/*
|--------------------------------------------------------------------------
| BENEFICIO PREMIUM
|--------------------------------------------------------------------------
*/

function PremiumBenefit({
  icon,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <View
        style={{
          width: 27,
          height: 27,
          borderRadius: 9,
          backgroundColor:
            YoliaColors.white,
          justifyContent: 'center',
          alignItems: 'center',
          borderWidth: 1,
          borderColor:
            YoliaColors.border,
        }}
      >
        <Ionicons
          name={icon}
          size={13}
          color={YoliaColors.green}
        />
      </View>

      <Text
        style={{
          flex: 1,
          marginLeft: 8,
          color: YoliaColors.text,
          fontSize: 10,
          fontWeight: '600',
        }}
      >
        {text}
      </Text>
    </View>
  );
}

/*
|--------------------------------------------------------------------------
| DIVISOR
|--------------------------------------------------------------------------
*/

function Divider() {
  return (
    <View
      style={{
        height: 1,
        backgroundColor:
          YoliaColors.border,
        marginLeft: 69,
      }}
    />
  );
}