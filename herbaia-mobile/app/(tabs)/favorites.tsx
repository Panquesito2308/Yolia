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
| IMAGEN DE FAVORITO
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

  if (!uri || errorImagen) {
    return (
      <View
        style={{
          width: 86,
          height: 86,
          borderRadius: 18,
          backgroundColor: '#DCFCE7',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Ionicons
          name="leaf"
          size={34}
          color="#166534"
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
        width: 86,
        height: 86,
        borderRadius: 18,
        backgroundColor: '#E5E7EB',
      }}
    />
  );
}

/*
|--------------------------------------------------------------------------
| PANTALLA FAVORITOS
|--------------------------------------------------------------------------
*/

export default function FavoritesScreen() {
  const router =
    useRouter();

  const {
    user,
    ready,
  } = useAuth();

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
          backgroundColor: '#F4F6F8',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator
          size="large"
          color="#166534"
        />

        <Text
          style={{
            marginTop: 14,
            color: '#6B7280',
            fontSize: 15,
          }}
        >
          Cargando...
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
        edges={[
          'top',
          'left',
          'right',
        ]}
        style={{
          flex: 1,
          backgroundColor: '#F4F6F8',
        }}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 30,
            paddingBottom: 80,
          }}
        >
          <View
            style={{
              width: 92,
              height: 92,
              borderRadius: 46,
              backgroundColor: '#DCFCE7',
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 22,
            }}
          >
            <Ionicons
              name="heart-outline"
              size={44}
              color="#166534"
            />
          </View>

          <Text
            style={{
              color: '#111827',
              fontSize: 26,
              fontWeight: '900',
              textAlign: 'center',
            }}
          >
            Tus favoritos
          </Text>

          <Text
            style={{
              color: '#6B7280',
              fontSize: 15,
              lineHeight: 23,
              textAlign: 'center',
              marginTop: 10,
              maxWidth: 330,
            }}
          >
            Inicia sesión para guardar
            tus plantas favoritas y
            encontrarlas fácilmente
            cuando las necesites.
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              router.push('/login')
            }
            style={{
              marginTop: 26,
              backgroundColor: '#166534',
              borderRadius: 18,
              paddingVertical: 15,
              paddingHorizontal: 28,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons
              name="person-outline"
              size={20}
              color="#FFFFFF"
            />

            <Text
              style={{
                marginLeft: 8,
                color: '#FFFFFF',
                fontSize: 16,
                fontWeight: '800',
              }}
            >
              Iniciar sesión
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() =>
              router.push(
                '/(tabs)/catalog'
              )
            }
            style={{
              marginTop: 14,
              paddingVertical: 10,
              paddingHorizontal: 20,
            }}
          >
            <Text
              style={{
                color: '#166534',
                fontSize: 14,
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
  | LISTA DE FAVORITOS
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
        backgroundColor: '#F4F6F8',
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

        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => {
              refresh().catch(
                () => {}
              );
            }}
            tintColor="#166534"
            colors={[
              '#166534',
            ]}
          />
        }

        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 22,
          paddingBottom: 115,

          flexGrow:
            favorites.length === 0
              ? 1
              : undefined,
        }}

        /*
        |--------------------------------------------------------------------------
        | ENCABEZADO
        |--------------------------------------------------------------------------
        */

        ListHeaderComponent={
          <View
            style={{
              marginBottom: 22,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 17,
                  backgroundColor: '#DCFCE7',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="heart"
                  size={26}
                  color="#166534"
                />
              </View>

              <View
                style={{
                  flex: 1,
                  marginLeft: 14,
                }}
              >
                <Text
                  style={{
                    color: '#111827',
                    fontSize: 28,
                    fontWeight: '900',
                  }}
                >
                  Favoritos
                </Text>

                <Text
                  style={{
                    color: '#6B7280',
                    fontSize: 14,
                    marginTop: 2,
                  }}
                >
                  {favorites.length === 1
                    ? '1 planta guardada'
                    : `${favorites.length} plantas guardadas`}
                </Text>
              </View>
            </View>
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
                justifyContent: 'center',
                alignItems: 'center',
                paddingBottom: 100,
              }}
            >
              <ActivityIndicator
                size="large"
                color="#166534"
              />

              <Text
                style={{
                  marginTop: 12,
                  color: '#6B7280',
                  fontSize: 14,
                }}
              >
                Cargando favoritos...
              </Text>
            </View>
          ) : (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: 25,
                paddingBottom: 100,
              }}
            >
              <View
                style={{
                  width: 90,
                  height: 90,
                  borderRadius: 45,
                  backgroundColor: '#E5E7EB',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="heart-outline"
                  size={42}
                  color="#9CA3AF"
                />
              </View>

              <Text
                style={{
                  color: '#111827',
                  fontSize: 21,
                  fontWeight: '800',
                  textAlign: 'center',
                  marginTop: 20,
                }}
              >
                Aún no tienes favoritos
              </Text>

              <Text
                style={{
                  color: '#6B7280',
                  fontSize: 14,
                  lineHeight: 21,
                  textAlign: 'center',
                  marginTop: 8,
                  maxWidth: 310,
                }}
              >
                Explora el catálogo y
                guarda las plantas que
                quieras consultar más
                adelante.
              </Text>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  router.push(
                    '/(tabs)/catalog'
                  )
                }
                style={{
                  marginTop: 22,
                  backgroundColor: '#166534',
                  borderRadius: 17,
                  paddingVertical: 14,
                  paddingHorizontal: 25,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="leaf-outline"
                  size={19}
                  color="#FFFFFF"
                />

                <Text
                  style={{
                    color: '#FFFFFF',
                    fontWeight: '800',
                    fontSize: 15,
                    marginLeft: 8,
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
        | TARJETA DE PLANTA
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
              backgroundColor: '#FFFFFF',
              borderRadius: 22,
              padding: 12,
              marginBottom: 14,

              flexDirection: 'row',
              alignItems: 'center',

              shadowColor: '#000000',
              shadowOpacity: 0.05,
              shadowRadius: 10,

              shadowOffset: {
                width: 0,
                height: 4,
              },

              elevation: 3,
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
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  color: '#111827',
                  fontSize: 17,
                  fontWeight: '800',
                }}
              >
                {item.nombre_comun}
              </Text>

              {item.nombre_cientifico ? (
                <Text
                  numberOfLines={1}
                  style={{
                    color: '#6B7280',
                    fontSize: 13,
                    fontStyle: 'italic',
                    marginTop: 3,
                  }}
                >
                  {
                    item.nombre_cientifico
                  }
                </Text>
              ) : null}

              {item.categoria ? (
                <View
                  style={{
                    alignSelf:
                      'flex-start',

                    backgroundColor:
                      '#F0FDF4',

                    borderRadius: 10,

                    paddingHorizontal:
                      8,

                    paddingVertical:
                      4,

                    marginTop: 7,
                  }}
                >
                  <Text
                    style={{
                      color: '#166534',
                      fontSize: 11,
                      fontWeight: '700',
                    }}
                  >
                    {item.categoria}
                  </Text>
                </View>
              ) : null}

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 8,
                }}
              >
                <Ionicons
                  name="heart"
                  size={15}
                  color="#DC2626"
                />

                <Text
                  style={{
                    marginLeft: 5,
                    color: '#6B7280',
                    fontSize: 12,
                    fontWeight: '600',
                  }}
                >
                  Guardada
                </Text>
              </View>
            </View>

            <Ionicons
              name="chevron-forward"
              size={22}
              color="#9CA3AF"
            />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}