import { YoliaColors } from '@/constants/yoliaTheme';
import { API_URL } from '@/services/apiUrl';
import { useAuth } from '@/store/authStore';
import { useFavorites } from '@/store/favoritesStore';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useState } from 'react';

import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

/*
|--------------------------------------------------------------------------
| OBTENER URL DE IMAGEN
|--------------------------------------------------------------------------
*/

function obtenerImagenPlanta(
  imagen?: string | null
) {
  if (!imagen) {
    return null;
  }

  if (
    imagen.startsWith('http://') ||
    imagen.startsWith('https://')
  ) {
    return imagen;
  }

  return `${API_URL}/uploads/${imagen}`;
}

/*
|--------------------------------------------------------------------------
| IMAGEN DEL FAVORITO
|--------------------------------------------------------------------------
*/

function FavoriteImage({
  imagen,
}: {
  imagen?: string | null;
}) {
  const [errorImagen, setErrorImagen] =
    useState(false);

  const uri =
    obtenerImagenPlanta(imagen);

  /*
  |--------------------------------------------------------------------------
  | FALLBACK
  |--------------------------------------------------------------------------
  */

  if (!uri || errorImagen) {
    return (
      <View
        style={{
          width: 98,
          height: 98,

          borderRadius: 16,

          backgroundColor:
            YoliaColors.greenLight,

          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Ionicons
          name="leaf-outline"
          size={34}
          color={YoliaColors.green}
        />
      </View>
    );
  }

  return (
    <Image
      source={{
        uri,
      }}
      onError={() =>
        setErrorImagen(true)
      }
      resizeMode="cover"
      style={{
        width: 98,
        height: 98,

        borderRadius: 16,

        backgroundColor:
          YoliaColors.beigeLight,
      }}
    />
  );
}

/*
|--------------------------------------------------------------------------
| FAVORITOS
|--------------------------------------------------------------------------
*/

export default function FavoritesScreen() {
  const router = useRouter();

  /*
  |--------------------------------------------------------------------------
  | AUTENTICACIÓN
  |--------------------------------------------------------------------------
  */

  const {
    user,
    ready,
  } = useAuth();

  /*
  |--------------------------------------------------------------------------
  | FAVORITOS
  |--------------------------------------------------------------------------
  */

  const {
    favorites,
    loaded,
    refresh,
  } = useFavorites();

  const loading =
    !loaded;

  /*
  |--------------------------------------------------------------------------
  | CARGANDO SESIÓN
  |--------------------------------------------------------------------------
  */

  if (!ready) {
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
            marginTop: 13,

            color:
              YoliaColors.textSecondary,

            fontSize: 13,
          }}
        >
          Cargando...
        </Text>
      </SafeAreaView>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | USUARIO SIN SESIÓN
  |--------------------------------------------------------------------------
  */

  if (!user) {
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
            Favoritos
          </Text>

          <Text
            style={{
              marginTop: 5,

              color:
                YoliaColors.textSecondary,

              fontSize: 13,
            }}
          >
            Tus plantas favoritas en un solo lugar.
          </Text>
        </View>

        {/*
        |--------------------------------------------------------------------------
        | INVITADO
        |--------------------------------------------------------------------------
        */}

        <View
          style={{
            flex: 1,

            justifyContent: 'center',
            alignItems: 'center',

            paddingHorizontal: 28,
            paddingBottom: 110,
          }}
        >
          {/*
          |--------------------------------------------------------------------------
          | ICONO
          |--------------------------------------------------------------------------
          */}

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

                shadowColor: '#000',
                shadowOpacity: 0.05,
                shadowRadius: 8,

                shadowOffset: {
                  width: 0,
                  height: 3,
                },

                elevation: 2,
              }}
            >
              <Ionicons
                name="heart-outline"
                size={34}
                color={YoliaColors.green}
              />
            </View>
          </View>

          {/*
          |--------------------------------------------------------------------------
          | TEXTO
          |--------------------------------------------------------------------------
          */}

          <Text
            style={{
              marginTop: 24,

              color: YoliaColors.text,

              fontSize: 23,
              fontWeight: '900',

              textAlign: 'center',
            }}
          >
            Guarda tus plantas favoritas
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
            Inicia sesión para guardar las plantas
            que te interesan y encontrarlas
            fácilmente cuando las necesites.
          </Text>

          {/*
          |--------------------------------------------------------------------------
          | INICIAR SESIÓN
          |--------------------------------------------------------------------------
          */}

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              router.push('/login')
            }
            style={{
              width: '100%',

              marginTop: 26,

              minHeight: 53,

              borderRadius: 17,

              backgroundColor:
                YoliaColors.green,

              flexDirection: 'row',

              alignItems: 'center',
              justifyContent: 'center',

              shadowColor:
                YoliaColors.greenDark,

              shadowOpacity: 0.15,
              shadowRadius: 8,

              shadowOffset: {
                width: 0,
                height: 4,
              },

              elevation: 3,
            }}
          >
            <Ionicons
              name="person-outline"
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

          {/*
          |--------------------------------------------------------------------------
          | CATÁLOGO
          |--------------------------------------------------------------------------
          */}

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() =>
              router.push('/catalog')
            }
            style={{
              marginTop: 12,

              paddingVertical: 11,
              paddingHorizontal: 20,

              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Ionicons
              name="leaf-outline"
              size={16}
              color={YoliaColors.green}
            />

            <Text
              style={{
                marginLeft: 6,

                color: YoliaColors.green,

                fontSize: 13,
                fontWeight: '700',
              }}
            >
              Seguir explorando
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
        data={favorites}

        keyExtractor={(
          item,
          index
        ) =>
          String(
            item.id_planta ??
              index
          )
        }

        showsVerticalScrollIndicator={
          false
        }

        /*
        |--------------------------------------------------------------------------
        | REFRESH
        |--------------------------------------------------------------------------
        */

        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => {
              refresh().catch(
                () => {}
              );
            }}
            tintColor={
              YoliaColors.green
            }
            colors={[
              YoliaColors.green,
            ]}
          />
        }

        /*
        |--------------------------------------------------------------------------
        | ESPACIADO
        |--------------------------------------------------------------------------
        */

        contentContainerStyle={{
          paddingHorizontal: 20,

          paddingTop: 12,
          paddingBottom: 130,

          flexGrow:
            favorites.length === 0
              ? 1
              : undefined,
        }}

        /*
        |--------------------------------------------------------------------------
        | HEADER
        |--------------------------------------------------------------------------
        */

        ListHeaderComponent={
          <View
            style={{
              marginBottom: 24,
            }}
          >
            {/*
            |--------------------------------------------------------------------------
            | TÍTULO
            |--------------------------------------------------------------------------
            */}

            <Text
              style={{
                color: YoliaColors.green,

                fontSize: 13,
                fontWeight: '700',

                textTransform:
                  'uppercase',

                letterSpacing: 1.2,
              }}
            >
              Yolia
            </Text>

            <View
              style={{
                marginTop: 4,

                flexDirection: 'row',
                alignItems: 'center',
                justifyContent:
                  'space-between',
              }}
            >
              <View
                style={{
                  flex: 1,
                }}
              >
                <Text
                  style={{
                    color:
                      YoliaColors.text,

                    fontSize: 30,
                    lineHeight: 36,

                    fontWeight: '900',
                  }}
                >
                  Favoritos
                </Text>

                <Text
                  style={{
                    marginTop: 4,

                    color:
                      YoliaColors.textSecondary,

                    fontSize: 13,
                  }}
                >
                  {favorites.length === 1
                    ? '1 planta guardada'
                    : `${favorites.length} plantas guardadas`}
                </Text>
              </View>

              {/*
              |--------------------------------------------------------------------------
              | CORAZÓN
              |--------------------------------------------------------------------------
              */}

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
                  name="heart"
                  size={23}
                  color={
                    YoliaColors.green
                  }
                />
              </View>
            </View>

            {/*
            |--------------------------------------------------------------------------
            | MENSAJE
            |--------------------------------------------------------------------------
            */}

            {favorites.length > 0 && (
              <View
                style={{
                  marginTop: 20,

                  paddingHorizontal: 15,
                  paddingVertical: 13,

                  borderRadius: 16,

                  backgroundColor:
                    YoliaColors.beigeLight,

                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <View
                  style={{
                    width: 34,
                    height: 34,

                    borderRadius: 11,

                    backgroundColor:
                      YoliaColors.white,

                    justifyContent:
                      'center',

                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="bookmark-outline"
                    size={17}
                    color={
                      YoliaColors.green
                    }
                  />
                </View>

                <Text
                  style={{
                    flex: 1,

                    marginLeft: 10,

                    color:
                      YoliaColors.textSecondary,

                    fontSize: 11,
                    lineHeight: 16,
                  }}
                >
                  Aquí encontrarás las plantas que
                  has guardado para consultar más
                  adelante.
                </Text>
              </View>
            )}
          </View>
        }

        /*
        |--------------------------------------------------------------------------
        | SIN FAVORITOS
        |--------------------------------------------------------------------------
        */

        ListEmptyComponent={
          loading ? (
            <View
              style={{
                flex: 1,

                justifyContent:
                  'center',

                alignItems: 'center',

                paddingBottom: 100,
              }}
            >
              <ActivityIndicator
                size="large"
                color={
                  YoliaColors.green
                }
              />

              <Text
                style={{
                  marginTop: 12,

                  color:
                    YoliaColors.textSecondary,

                  fontSize: 13,
                }}
              >
                Cargando favoritos...
              </Text>
            </View>
          ) : (
            <View
              style={{
                flex: 1,

                justifyContent:
                  'center',

                alignItems: 'center',

                paddingHorizontal: 20,
                paddingBottom: 100,
              }}
            >
              {/*
              |--------------------------------------------------------------------------
              | ICONO VACÍO
              |--------------------------------------------------------------------------
              */}

              <View
                style={{
                  width: 100,
                  height: 100,

                  borderRadius: 32,

                  backgroundColor:
                    YoliaColors.beigeLight,

                  justifyContent:
                    'center',

                  alignItems: 'center',
                }}
              >
                <View
                  style={{
                    width: 65,
                    height: 65,

                    borderRadius: 22,

                    backgroundColor:
                      YoliaColors.white,

                    justifyContent:
                      'center',

                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="heart-outline"
                    size={32}
                    color={
                      YoliaColors.greenSoft
                    }
                  />
                </View>
              </View>

              <Text
                style={{
                  marginTop: 22,

                  color:
                    YoliaColors.text,

                  fontSize: 21,
                  fontWeight: '900',

                  textAlign: 'center',
                }}
              >
                Aún no tienes favoritos
              </Text>

              <Text
                style={{
                  marginTop: 8,

                  maxWidth: 310,

                  color:
                    YoliaColors.textSecondary,

                  fontSize: 13,
                  lineHeight: 20,

                  textAlign: 'center',
                }}
              >
                Explora el catálogo y guarda las
                plantas que quieras consultar más
                adelante.
              </Text>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  router.push('/catalog')
                }
                style={{
                  marginTop: 22,

                  minHeight: 49,

                  paddingHorizontal: 22,

                  borderRadius: 16,

                  backgroundColor:
                    YoliaColors.green,

                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent:
                    'center',
                }}
              >
                <Ionicons
                  name="leaf-outline"
                  size={18}
                  color={
                    YoliaColors.white
                  }
                />

                <Text
                  style={{
                    marginLeft: 7,

                    color:
                      YoliaColors.white,

                    fontSize: 13,
                    fontWeight: '800',
                  }}
                >
                  Explorar plantas
                </Text>
              </TouchableOpacity>
            </View>
          )
        }

        /*
        |--------------------------------------------------------------------------
        | TARJETA DE FAVORITO
        |--------------------------------------------------------------------------
        */

        renderItem={({
          item,
        }) => (
          <TouchableOpacity
            activeOpacity={0.88}

            onPress={() => {
              router.push({
                pathname:
                  '/plant/[id]',

                params: {
                  id:
                    item.id_planta.toString(),
                },
              });
            }}

            style={{
              minHeight: 116,

              marginBottom: 11,

              padding: 9,

              borderRadius: 20,

              backgroundColor:
                YoliaColors.white,

              borderWidth: 1,
              borderColor:
                YoliaColors.border,

              flexDirection: 'row',
              alignItems: 'center',

              shadowColor: '#000',
              shadowOpacity: 0.025,
              shadowRadius: 6,

              shadowOffset: {
                width: 0,
                height: 3,
              },

              elevation: 1,
            }}
          >
            {/*
            |--------------------------------------------------------------------------
            | IMAGEN
            |--------------------------------------------------------------------------
            */}

            <FavoriteImage
              imagen={
                item.imagen_principal
              }
            />

            {/*
            |--------------------------------------------------------------------------
            | INFORMACIÓN
            |--------------------------------------------------------------------------
            */}

            <View
              style={{
                flex: 1,

                marginLeft: 14,

                paddingVertical: 5,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems:
                    'flex-start',
                }}
              >
                <View
                  style={{
                    flex: 1,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      color:
                        YoliaColors.text,

                      fontSize: 16,
                      fontWeight: '800',
                    }}
                  >
                    {item.nombre_comun}
                  </Text>

                  {item.nombre_cientifico ? (
                    <Text
                      numberOfLines={1}
                      style={{
                        marginTop: 3,

                        color:
                          YoliaColors.textSecondary,

                        fontSize: 11,

                        fontStyle:
                          'italic',
                      }}
                    >
                      {
                        item.nombre_cientifico
                      }
                    </Text>
                  ) : null}
                </View>

                {/*
                |--------------------------------------------------------------------------
                | FLECHA
                |--------------------------------------------------------------------------
                */}

                <View
                  style={{
                    width: 30,
                    height: 30,

                    borderRadius: 11,

                    backgroundColor:
                      YoliaColors.greenLight,

                    justifyContent:
                      'center',

                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={
                      YoliaColors.green
                    }
                  />
                </View>
              </View>

              {/*
              |--------------------------------------------------------------------------
              | CATEGORÍA
              |--------------------------------------------------------------------------
              */}

              {item.categoria ? (
                <View
                  style={{
                    alignSelf:
                      'flex-start',

                    marginTop: 11,

                    paddingHorizontal: 9,
                    paddingVertical: 5,

                    borderRadius: 20,

                    backgroundColor:
                      YoliaColors.greenLight,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      maxWidth: 140,

                      color:
                        YoliaColors.greenDark,

                      fontSize: 10,
                      fontWeight: '700',
                    }}
                  >
                    {item.categoria}
                  </Text>
                </View>
              ) : null}

              {/*
              |--------------------------------------------------------------------------
              | GUARDADA
              |--------------------------------------------------------------------------
              */}

              <View
                style={{
                  marginTop: 7,

                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="heart"
                  size={13}
                  color={
                    YoliaColors.green
                  }
                />

                <Text
                  style={{
                    marginLeft: 5,

                    color:
                      YoliaColors.textSecondary,

                    fontSize: 10,
                    fontWeight: '600',
                  }}
                >
                  Guardada
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}