import { API_URL } from '@/services/apiUrl';
import { useAuth } from '@/store/authStore';
import { useFavorites } from '@/store/favoritesStore';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const IMAGEN_PREDETERMINADA =
  'https://images.unsplash.com/photo-1512428813834-c702c7702b78?w=800';

/*
|--------------------------------------------------------------------------
| OBTENER IMAGEN
|--------------------------------------------------------------------------
*/

function obtenerImagenPlanta(imagen?: string | null) {
  if (!imagen) {
    return IMAGEN_PREDETERMINADA;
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
| FAVORITOS
|--------------------------------------------------------------------------
*/

export default function FavoritesScreen() {
  const router = useRouter();

  const { user, token, ready } = useAuth();

  const {
    favorites,
    loaded,
    toggleFavorite,
    refresh,
  } = useFavorites();

  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  /*
  |--------------------------------------------------------------------------
  | CARGAR FAVORITOS
  |--------------------------------------------------------------------------
  */

  const cargarFavoritos = useCallback(async () => {
    // Invitado: no hacemos petición a /api/favoritos
    if (!token) {
      setError('');
      return;
    }

    try {
      setError('');
      await refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar los favoritos'
      );
    }
  }, [refresh, token]);

  /*
  |--------------------------------------------------------------------------
  | RECARGAR AL ENTRAR
  |--------------------------------------------------------------------------
  */

  useFocusEffect(
    useCallback(() => {
      if (ready && token) {
        cargarFavoritos();
      }
    }, [ready, token, cargarFavoritos])
  );

  /*
  |--------------------------------------------------------------------------
  | PULL TO REFRESH
  |--------------------------------------------------------------------------
  */

  async function actualizar() {
    if (!token) {
      return;
    }

    try {
      setRefreshing(true);
      await cargarFavoritos();
    } finally {
      setRefreshing(false);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | ELIMINAR FAVORITO
  |--------------------------------------------------------------------------
  */

  async function eliminarFavorito(
    item: (typeof favorites)[number]
  ) {
    if (!token) {
      return;
    }

    try {
      await toggleFavorite(item);
    } catch (err) {
      Alert.alert(
        'No se pudo eliminar',
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al eliminar el favorito'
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
      <View
        style={{
          flex: 1,
          backgroundColor: '#F9FAFB',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator
          size="large"
          color="#166534"
        />
      </View>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | INVITADO
  |--------------------------------------------------------------------------
  */

  if (!user || !token) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#F9FAFB',
          paddingTop: 60,
          paddingHorizontal: 24,
        }}
      >
        {/* TÍTULO */}

        <View>
          <Text
            style={{
              fontSize: 32,
              fontWeight: '900',
              color: '#111827',
            }}
          >
            Favoritos
          </Text>

          <Text
            style={{
              color: '#6B7280',
              marginTop: 6,
              fontSize: 15,
            }}
          >
            Tus plantas medicinales guardadas
          </Text>
        </View>

        {/* CONTENIDO INVITADO */}

        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingBottom: 100,
          }}
        >
          <View
            style={{
              width: 130,
              height: 130,
              borderRadius: 65,
              backgroundColor: '#DCFCE7',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: 90,
                height: 90,
                borderRadius: 45,
                backgroundColor: '#BBF7D0',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="heart-outline"
                size={50}
                color="#166534"
              />
            </View>
          </View>

          <Text
            style={{
              marginTop: 28,
              fontSize: 23,
              fontWeight: '900',
              color: '#111827',
              textAlign: 'center',
            }}
          >
            Guarda tus plantas favoritas
          </Text>

          <Text
            style={{
              marginTop: 10,
              fontSize: 15,
              color: '#6B7280',
              textAlign: 'center',
              lineHeight: 23,
              maxWidth: 320,
            }}
          >
            Inicia sesión para guardar tus plantas
            medicinales favoritas y consultarlas cuando
            quieras.
          </Text>

          {/* INICIAR SESIÓN */}

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/login')}
            style={{
              marginTop: 28,
              width: '100%',
              maxWidth: 320,
              height: 54,
              borderRadius: 18,
              backgroundColor: '#166534',
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Ionicons
              name="log-in-outline"
              size={21}
              color="#FFFFFF"
            />

            <Text
              style={{
                color: '#FFFFFF',
                fontSize: 16,
                fontWeight: '800',
                marginLeft: 8,
              }}
            >
              Iniciar sesión
            </Text>
          </TouchableOpacity>

          {/* TEXTO SECUNDARIO */}

          <Text
            style={{
              marginTop: 18,
              color: '#9CA3AF',
              fontSize: 13,
              textAlign: 'center',
            }}
          >
            Puedes seguir explorando Yolia sin iniciar
            sesión.
          </Text>
        </View>
      </View>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | USUARIO AUTENTICADO
  |--------------------------------------------------------------------------
  */

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#F9FAFB',
        paddingTop: 60,
        paddingHorizontal: 20,
      }}
    >
      {/* ENCABEZADO */}

      <View
        style={{
          marginBottom: 24,
        }}
      >
        <Text
          style={{
            fontSize: 32,
            fontWeight: '900',
            color: '#111827',
          }}
        >
          Favoritos
        </Text>

        <Text
          style={{
            color: '#6B7280',
            marginTop: 6,
            fontSize: 15,
          }}
        >
          Tus plantas medicinales guardadas
        </Text>
      </View>

      {/* CARGANDO */}

      {!loaded && !error ? (
        <View
          style={{
            flex: 1,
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
              marginTop: 12,
              color: '#6B7280',
            }}
          >
            Cargando favoritos...
          </Text>
        </View>
      ) : error ? (
        /*
        |--------------------------------------------------------------------------
        | ERROR
        |--------------------------------------------------------------------------
        */

        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 20,
          }}
        >
          <Ionicons
            name="cloud-offline-outline"
            size={70}
            color="#D1D5DB"
          />

          <Text
            style={{
              marginTop: 18,
              color: '#B91C1C',
              fontSize: 17,
              fontWeight: '700',
              textAlign: 'center',
            }}
          >
            No se pudieron cargar los favoritos
          </Text>

          <Text
            style={{
              color: '#6B7280',
              marginTop: 8,
              textAlign: 'center',
            }}
          >
            {error}
          </Text>

          <TouchableOpacity
            onPress={cargarFavoritos}
            style={{
              marginTop: 20,
              backgroundColor: '#166534',
              paddingHorizontal: 20,
              paddingVertical: 12,
              borderRadius: 16,
            }}
          >
            <Text
              style={{
                color: '#FFFFFF',
                fontWeight: 'bold',
              }}
            >
              Reintentar
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        /*
        |--------------------------------------------------------------------------
        | LISTA DE FAVORITOS
        |--------------------------------------------------------------------------
        */

        <FlatList
          data={favorites}
          keyExtractor={(item) =>
            String(item.id_planta)
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: 120,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={actualizar}
              colors={['#166534']}
              tintColor="#166534"
            />
          }

          /*
          |--------------------------------------------------------------------------
          | SIN FAVORITOS
          |--------------------------------------------------------------------------
          */

          ListEmptyComponent={
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                paddingBottom: 80,
              }}
            >
              <View
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  backgroundColor: '#FEE2E2',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="heart-outline"
                  size={62}
                  color="#EF4444"
                />
              </View>

              <Text
                style={{
                  marginTop: 22,
                  fontSize: 20,
                  fontWeight: '800',
                  color: '#111827',
                }}
              >
                No hay favoritos
              </Text>

              <Text
                style={{
                  marginTop: 8,
                  fontSize: 15,
                  color: '#6B7280',
                  textAlign: 'center',
                  lineHeight: 22,
                }}
              >
                Guarda las plantas que quieras consultar
                más tarde.
              </Text>
            </View>
          }

          /*
          |--------------------------------------------------------------------------
          | TARJETA
          |--------------------------------------------------------------------------
          */

          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() =>
                router.push({
                  pathname: '/plant/[id]',
                  params: {
                    id: String(item.id_planta),
                  },
                })
              }
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                marginBottom: 18,
                overflow: 'hidden',

                elevation: 3,

                shadowColor: '#000000',
                shadowOpacity: 0.06,
                shadowRadius: 10,

                shadowOffset: {
                  width: 0,
                  height: 4,
                },
              }}
            >
              {/* IMAGEN */}

              <Image
                source={{
                  uri: obtenerImagenPlanta(
                    item.imagen_principal
                  ),
                }}
                style={{
                  width: '100%',
                  height: 180,
                }}
              />

              {/* QUITAR FAVORITO */}

              <TouchableOpacity
                onPress={() =>
                  eliminarFavorito(item)
                }
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 14,

                  width: 42,
                  height: 42,

                  borderRadius: 21,

                  backgroundColor: '#FFFFFF',

                  justifyContent: 'center',
                  alignItems: 'center',

                  elevation: 4,
                }}
              >
                <Ionicons
                  name="heart"
                  size={22}
                  color="#EF4444"
                />
              </TouchableOpacity>

              {/* INFORMACIÓN */}

              <View
                style={{
                  padding: 18,
                }}
              >
                <Text
                  style={{
                    fontSize: 22,
                    fontWeight: 'bold',
                    color: '#111827',
                  }}
                >
                  {item.nombre_comun}
                </Text>

                <Text
                  style={{
                    marginTop: 4,
                    color: '#166534',
                    fontStyle: 'italic',
                  }}
                >
                  {item.nombre_cientifico}
                </Text>

                <Text
                  numberOfLines={2}
                  style={{
                    color: '#6B7280',
                    marginTop: 8,
                    lineHeight: 22,
                  }}
                >
                  {item.descripcion ||
                    'Sin descripción disponible'}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}