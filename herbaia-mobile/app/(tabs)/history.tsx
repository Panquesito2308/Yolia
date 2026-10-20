import { YoliaColors } from '@/constants/yoliaTheme';
import { useAuth } from '@/store/authStore';
import { scanHistory } from '@/store/historyStore';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

/*
|--------------------------------------------------------------------------
| HISTORIAL
|--------------------------------------------------------------------------
*/

export default function HistoryScreen() {
  const router = useRouter();

  const {
    user,
    token,
    ready,
  } = useAuth();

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
          Cargando historial...
        </Text>
      </SafeAreaView>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | INVITADO
  |--------------------------------------------------------------------------
  */

  if (!user || !token) {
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
        {/*
        |--------------------------------------------------------------------------
        | HEADER
        |--------------------------------------------------------------------------
        */}

        <View
          style={{
            paddingHorizontal: 20,
            paddingTop: 12,
          }}
        >
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() =>
              router.back()
            }
            style={{
              width: 40,
              height: 40,
              borderRadius: 13,
              backgroundColor:
                YoliaColors.white,
              borderWidth: 1,
              borderColor:
                YoliaColors.border,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 18,
            }}
          >
            <Ionicons
              name="arrow-back"
              size={20}
              color={YoliaColors.green}
            />
          </TouchableOpacity>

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
            Historial
          </Text>

          <Text
            style={{
              marginTop: 5,
              color:
                YoliaColors.textSecondary,
              fontSize: 13,
            }}
          >
            Tus identificaciones recientes
          </Text>
        </View>

        {/*
        |--------------------------------------------------------------------------
        | MENSAJE INVITADO
        |--------------------------------------------------------------------------
        */}

        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 28,
            paddingBottom: 100,
          }}
        >
          <View
            style={{
              width: 104,
              height: 104,
              borderRadius: 34,
              backgroundColor:
                YoliaColors.greenLight,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: 68,
                height: 68,
                borderRadius: 23,
                backgroundColor:
                  YoliaColors.white,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="time-outline"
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
            Guarda tu historial
          </Text>

          <Text
            style={{
              marginTop: 9,
              color:
                YoliaColors.textSecondary,
              fontSize: 14,
              lineHeight: 21,
              maxWidth: 320,
              textAlign: 'center',
            }}
          >
            Inicia sesión para guardar las
            plantas que escanees y consultar
            tus identificaciones anteriores.
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              router.push('/login')
            }
            style={{
              width: '100%',
              maxWidth: 330,
              minHeight: 53,
              marginTop: 26,
              borderRadius: 17,
              backgroundColor:
                YoliaColors.green,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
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
            activeOpacity={0.75}
            onPress={() =>
              router.push('/catalog')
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
              Explorar catálogo
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | USUARIO CON SESIÓN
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
      <FlatList
        data={scanHistory}
        keyExtractor={(item) =>
          item.id
        }
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 130,
        }}

        /*
        |--------------------------------------------------------------------------
        | HEADER
        |--------------------------------------------------------------------------
        */

        ListHeaderComponent={
          <View
            style={{
              marginBottom:
                scanHistory.length > 0
                  ? 20
                  : 0,
            }}
          >
            {/*
            |--------------------------------------------------------------------------
            | BOTÓN REGRESAR
            |--------------------------------------------------------------------------
            */}

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() =>
                router.back()
              }
              style={{
                width: 40,
                height: 40,
                borderRadius: 13,
                backgroundColor:
                  YoliaColors.white,
                borderWidth: 1,
                borderColor:
                  YoliaColors.border,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 18,
              }}
            >
              <Ionicons
                name="arrow-back"
                size={20}
                color={
                  YoliaColors.green
                }
              />
            </TouchableOpacity>

            {/*
            |--------------------------------------------------------------------------
            | TÍTULO
            |--------------------------------------------------------------------------
            */}

            <Text
              style={{
                color:
                  YoliaColors.green,
                fontSize: 13,
                fontWeight: '700',
                textTransform:
                  'uppercase',
                letterSpacing: 1.2,
              }}
            >
              Yolia
            </Text>

            <Text
              style={{
                marginTop: 4,
                color:
                  YoliaColors.text,
                fontSize: 30,
                lineHeight: 36,
                fontWeight: '900',
              }}
            >
              Historial
            </Text>

            <Text
              style={{
                marginTop: 5,
                color:
                  YoliaColors.textSecondary,
                fontSize: 13,
              }}
            >
              Tus identificaciones recientes
            </Text>

            {/*
            |--------------------------------------------------------------------------
            | RESUMEN
            |--------------------------------------------------------------------------
            */}

            {scanHistory.length > 0 ? (
              <View
                style={{
                  marginTop: 18,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderRadius: 16,
                  backgroundColor:
                    YoliaColors.greenLight,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <View
                  style={{
                    width: 35,
                    height: 35,
                    borderRadius: 11,
                    backgroundColor:
                      YoliaColors.white,
                    justifyContent:
                      'center',
                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="scan-outline"
                    size={17}
                    color={
                      YoliaColors.green
                    }
                  />
                </View>

                <View
                  style={{
                    flex: 1,
                    marginLeft: 10,
                  }}
                >
                  <Text
                    style={{
                      color:
                        YoliaColors.greenDark,
                      fontSize: 12,
                      fontWeight: '800',
                    }}
                  >
                    {scanHistory.length}{' '}
                    {scanHistory.length ===
                    1
                      ? 'identificación'
                      : 'identificaciones'}
                  </Text>

                  <Text
                    style={{
                      marginTop: 2,
                      color:
                        YoliaColors.textSecondary,
                      fontSize: 9,
                    }}
                  >
                    Plantas identificadas con Yolia
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
        }

        /*
        |--------------------------------------------------------------------------
        | HISTORIAL VACÍO
        |--------------------------------------------------------------------------
        */

        ListEmptyComponent={
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              paddingBottom: 80,
              paddingHorizontal: 15,
            }}
          >
            <View
              style={{
                width: 104,
                height: 104,
                borderRadius: 34,
                backgroundColor:
                  YoliaColors.greenLight,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 23,
                  backgroundColor:
                    YoliaColors.white,
                  justifyContent:
                    'center',
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="time-outline"
                  size={34}
                  color={
                    YoliaColors.green
                  }
                />
              </View>
            </View>

            <Text
              style={{
                marginTop: 23,
                color: YoliaColors.text,
                fontSize: 21,
                fontWeight: '900',
                textAlign: 'center',
              }}
            >
              Aún no hay escaneos
            </Text>

            <Text
              style={{
                marginTop: 8,
                color:
                  YoliaColors.textSecondary,
                fontSize: 13,
                lineHeight: 20,
                textAlign: 'center',
                maxWidth: 300,
              }}
            >
              Las plantas que identifiques
              con Yolia aparecerán aquí.
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() =>
                router.push('/scan')
              }
              style={{
                minHeight: 50,
                marginTop: 22,
                paddingHorizontal: 20,
                borderRadius: 16,
                backgroundColor:
                  YoliaColors.green,
                flexDirection: 'row',
                justifyContent:
                  'center',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="scan-outline"
                size={19}
                color={
                  YoliaColors.white
                }
              />

              <Text
                style={{
                  marginLeft: 8,
                  color:
                    YoliaColors.white,
                  fontSize: 13,
                  fontWeight: '800',
                }}
              >
                Escanear planta
              </Text>
            </TouchableOpacity>
          </View>
        }

        /*
        |--------------------------------------------------------------------------
        | TARJETAS DEL HISTORIAL
        |--------------------------------------------------------------------------
        */

        renderItem={({ item }) => (
          <View
            style={{
              marginBottom: 12,
              minHeight: 116,
              backgroundColor:
                YoliaColors.white,
              borderRadius: 20,
              borderWidth: 1,
              borderColor:
                YoliaColors.border,
              padding: 10,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            {/*
            |--------------------------------------------------------------------------
            | IMAGEN
            |--------------------------------------------------------------------------
            */}

            <View
              style={{
                width: 98,
                height: 98,
                borderRadius: 16,
                overflow: 'hidden',
                backgroundColor:
                  YoliaColors.greenLight,
              }}
            >
              {item.image ? (
                <Image
                  source={{
                    uri: item.image,
                  }}
                  resizeMode="cover"
                  style={{
                    width: '100%',
                    height: '100%',
                  }}
                />
              ) : (
                <View
                  style={{
                    flex: 1,
                    justifyContent:
                      'center',
                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="leaf-outline"
                    size={29}
                    color={
                      YoliaColors.green
                    }
                  />
                </View>
              )}
            </View>

            {/*
            |--------------------------------------------------------------------------
            | INFORMACIÓN
            |--------------------------------------------------------------------------
            */}

            <View
              style={{
                flex: 1,
                marginLeft: 13,
                paddingVertical: 2,
              }}
            >
              {/*
              | ETIQUETA
              */}

              <View
                style={{
                  alignSelf:
                    'flex-start',
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 50,
                  backgroundColor:
                    YoliaColors.greenLight,
                }}
              >
                <Text
                  style={{
                    color:
                      YoliaColors.greenDark,
                    fontSize: 8,
                    fontWeight: '800',
                  }}
                >
                  IDENTIFICADA
                </Text>
              </View>

              {/*
              | NOMBRE
              */}

              <Text
                numberOfLines={1}
                style={{
                  marginTop: 6,
                  color:
                    YoliaColors.text,
                  fontSize: 16,
                  fontWeight: '900',
                }}
              >
                {item.name}
              </Text>

              {/*
              | PRECISIÓN
              */}

              <View
                style={{
                  marginTop: 4,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="sparkles-outline"
                  size={12}
                  color={
                    YoliaColors.green
                  }
                />

                <Text
                  style={{
                    marginLeft: 4,
                    color:
                      YoliaColors.textSecondary,
                    fontSize: 9,
                    fontWeight: '600',
                  }}
                >
                  Precisión IA:{' '}
                  {item.confidence}
                </Text>
              </View>

              {/*
              | DESCRIPCIÓN
              */}

              {item.description ? (
                <Text
                  numberOfLines={1}
                  style={{
                    marginTop: 5,
                    color:
                      YoliaColors.textSecondary,
                    fontSize: 9,
                    lineHeight: 13,
                  }}
                >
                  {item.description}
                </Text>
              ) : null}

              {/*
              | FECHA
              */}

              <View
                style={{
                  marginTop: 7,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="time-outline"
                  size={12}
                  color={
                    YoliaColors.greenSoft
                  }
                />

                <Text
                  style={{
                    marginLeft: 4,
                    color:
                      YoliaColors.greenSoft,
                    fontSize: 9,
                    fontWeight: '700',
                  }}
                >
                  {item.date}
                </Text>
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}