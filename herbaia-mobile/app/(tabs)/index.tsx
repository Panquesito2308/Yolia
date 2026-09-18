import Screen from '@/components/ui/Screen';
import { YoliaColors } from '@/constants/yoliaTheme';
import { API_URL } from '@/services/apiUrl';
import { obtenerPlantas, PlantaApi } from '@/services/plantsApi';
import { useAuth } from '@/store/authStore';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';

import {
  useCallback,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

/*
|--------------------------------------------------------------------------
| OBTENER IMAGEN
|--------------------------------------------------------------------------
*/

function obtenerImagenPlanta(imagen?: string | null) {
  if (!imagen) {
    return 'https://images.unsplash.com/photo-1512428813834-c702c7702b78?w=600';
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
| HOME
|--------------------------------------------------------------------------
*/

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();

  const nombre =
    user?.nombre?.split(' ')[0] || 'Invitado';

  /*
  |--------------------------------------------------------------------------
  | ESTADOS
  |--------------------------------------------------------------------------
  */

  const [search, setSearch] = useState('');

  const [plants, setPlants] =
    useState<PlantaApi[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  /*
  |--------------------------------------------------------------------------
  | CARGAR PLANTAS
  |--------------------------------------------------------------------------
  */

  const cargarPlantas = useCallback(async () => {
    try {
      setError('');
      setLoading(true);

      const datos = await obtenerPlantas();

      setPlants(datos);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar las plantas'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /*
  |--------------------------------------------------------------------------
  | RECARGAR AL ENTRAR AL HOME
  |--------------------------------------------------------------------------
  */

  useFocusEffect(
    useCallback(() => {
      void cargarPlantas();
    }, [cargarPlantas])
  );

  /*
  |--------------------------------------------------------------------------
  | BUSCADOR
  |--------------------------------------------------------------------------
  */

  const filtered = useMemo(() => {
    const texto =
      search.trim().toLowerCase();

    if (!texto) {
      return plants;
    }

    return plants.filter((plant) => {
      const nombreComun =
        plant.nombre_comun?.toLowerCase() || '';

      const nombreCientifico =
        plant.nombre_cientifico?.toLowerCase() || '';

      const categoria =
        plant.categoria?.toLowerCase() || '';

      return (
        nombreComun.includes(texto) ||
        nombreCientifico.includes(texto) ||
        categoria.includes(texto)
      );
    });
  }, [plants, search]);

  /*
  |--------------------------------------------------------------------------
  | CATEGORÍAS
  |--------------------------------------------------------------------------
  */

  const categorias = useMemo(() => {
    const nombres = plants
      .map((plant) => plant.categoria)
      .filter(
        (categoria): categoria is string =>
          Boolean(categoria)
      );

    return Array.from(
      new Set(nombres)
    ).slice(0, 5);
  }, [plants]);

  /*
  |--------------------------------------------------------------------------
  | PLANTAS QUE SE MOSTRARÁN
  |--------------------------------------------------------------------------
  */

  const plantasHome = search
    ? filtered.slice(0, 8)
    : plants.slice(0, 5);

  /*
  |--------------------------------------------------------------------------
  | NAVEGACIÓN CATÁLOGO
  |--------------------------------------------------------------------------
  */

  function abrirCatalogo(params?: {
    categoria?: string;
    q?: string;
  }) {
    router.push({
      pathname: '/catalog',
      params: params || {},
    });
  }

  /*
  |--------------------------------------------------------------------------
  | ABRIR PLANTA
  |--------------------------------------------------------------------------
  */

  function abrirPlanta(id: number) {
    router.push({
      pathname: '/plant/[id]',
      params: {
        id: String(id),
      },
    });
  }

  /*
  |--------------------------------------------------------------------------
  | INTERFAZ
  |--------------------------------------------------------------------------
  */

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: 135,
        }}
      >
        {/*
        |--------------------------------------------------------------------------
        | HEADER
        |--------------------------------------------------------------------------
        */}

        <View
          style={{
            marginTop: 6,

            minHeight: 60,

            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {/*
          |--------------------------------------------------------------------------
          | LOGO
          |--------------------------------------------------------------------------
          */}

          <Image
            source={require('../../assets/images/Yolia_logo.png')}
            resizeMode="contain"
            style={{
              width: 145,
              height: 58,
            }}
          />

          {/*
          |--------------------------------------------------------------------------
          | PERFIL
          |--------------------------------------------------------------------------
          */}

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() =>
              router.push('/profile')
            }
            style={{
              width: 46,
              height: 46,

              borderRadius: 16,

              backgroundColor:
                YoliaColors.white,

              borderWidth: 1,
              borderColor:
                YoliaColors.border,

              justifyContent: 'center',
              alignItems: 'center',

              shadowColor: '#000',
              shadowOpacity: 0.035,
              shadowRadius: 6,

              shadowOffset: {
                width: 0,
                height: 2,
              },

              elevation: 2,
            }}
          >
            <Ionicons
              name="person-outline"
              size={21}
              color={YoliaColors.greenDark}
            />
          </TouchableOpacity>
        </View>

        {/*
        |--------------------------------------------------------------------------
        | BIENVENIDA
        |--------------------------------------------------------------------------
        */}

        <View
          style={{
            marginTop: 24,
          }}
        >
          <Text
            style={{
              color: YoliaColors.green,

              fontSize: 14,
              fontWeight: '700',
            }}
          >
            Hola, {nombre} 👋
          </Text>

          <Text
            style={{
              marginTop: 5,

              maxWidth: '94%',

              color: YoliaColors.text,

              fontSize: 29,
              lineHeight: 35,

              fontWeight: '900',
            }}
          >
            ¿Qué quieres descubrir hoy?
          </Text>

          <Text
            style={{
              marginTop: 8,

              maxWidth: '94%',

              color:
                YoliaColors.textSecondary,

              fontSize: 14,
              lineHeight: 21,
            }}
          >
            Explora plantas medicinales y conoce
            sus principales características.
          </Text>
        </View>

        {/*
        |--------------------------------------------------------------------------
        | BUSCADOR
        |--------------------------------------------------------------------------
        */}

        <View
          style={{
            marginTop: 22,

            minHeight: 57,

            backgroundColor:
              YoliaColors.white,

            borderRadius: 19,

            borderWidth: 1,
            borderColor:
              YoliaColors.border,

            flexDirection: 'row',
            alignItems: 'center',

            paddingHorizontal: 16,

            shadowColor: '#000',
            shadowOpacity: 0.035,
            shadowRadius: 8,

            shadowOffset: {
              width: 0,
              height: 3,
            },

            elevation: 2,
          }}
        >
          <Ionicons
            name="search-outline"
            size={21}
            color={YoliaColors.greenSoft}
          />

          <TextInput
            placeholder="Buscar una planta..."
            placeholderTextColor="#99958F"

            value={search}
            onChangeText={setSearch}

            autoCapitalize="none"
            returnKeyType="search"

            onSubmitEditing={() => {
              if (search.trim()) {
                abrirCatalogo({
                  q: search.trim(),
                });
              }
            }}

            style={{
              flex: 1,

              paddingLeft: 11,
              paddingVertical: 15,

              color: YoliaColors.text,

              fontSize: 15,
            }}
          />

          {search.length > 0 && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() =>
                setSearch('')
              }
            >
              <Ionicons
                name="close-circle"
                size={20}
                color="#AAA59D"
              />
            </TouchableOpacity>
          )}
        </View>

        {/*
        |--------------------------------------------------------------------------
        | CUANDO EL USUARIO ESTÁ BUSCANDO
        |--------------------------------------------------------------------------
        */}

        {search ? (
          <>
            <SectionHeader
              title="Resultados"
              subtitle={`${filtered.length} ${
                filtered.length === 1
                  ? 'planta encontrada'
                  : 'plantas encontradas'
              }`}
              action="Ver todas"
              onPress={() =>
                abrirCatalogo({
                  q: search,
                })
              }
            />

            <ContenidoPlantas
              loading={loading}
              error={error}
              plants={plantasHome}
              abrirPlanta={abrirPlanta}
              cargarPlantas={cargarPlantas}
            />
          </>
        ) : (
          <>
            {/*
            |--------------------------------------------------------------------------
            | EXPLORA YOLIA
            |--------------------------------------------------------------------------
            */}

            <SectionHeader
              title="Explora Yolia"
              subtitle="Todo lo que necesitas en un solo lugar"
            />

            <View
              style={{
                flexDirection: 'row',

                gap: 12,

                marginTop: 14,
              }}
            >
              {/*
              |--------------------------------------------------------------------------
              | CATÁLOGO
              |--------------------------------------------------------------------------
              */}

              <TouchableOpacity
                activeOpacity={0.87}
                onPress={() =>
                  abrirCatalogo()
                }
                style={{
                  flex: 1,

                  minHeight: 158,

                  borderRadius: 23,

                  backgroundColor:
                    YoliaColors.green,

                  padding: 17,

                  justifyContent:
                    'space-between',

                  overflow: 'hidden',

                  shadowColor:
                    YoliaColors.greenDark,

                  shadowOpacity: 0.12,
                  shadowRadius: 8,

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

                    width: 110,
                    height: 110,

                    borderRadius: 55,

                    backgroundColor:
                      'rgba(255,255,255,0.07)',

                    right: -35,
                    top: -30,
                  }}
                />

                <View
                  style={{
                    width: 43,
                    height: 43,

                    borderRadius: 14,

                    backgroundColor:
                      'rgba(255,255,255,0.15)',

                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="leaf-outline"
                    size={22}
                    color={
                      YoliaColors.white
                    }
                  />
                </View>

                <View>
                  <Text
                    style={{
                      color:
                        YoliaColors.white,

                      fontSize: 17,
                      fontWeight: '800',
                    }}
                  >
                    Catálogo
                  </Text>

                  <Text
                    style={{
                      marginTop: 4,

                      color: '#F1EEE8',

                      fontSize: 11,
                      lineHeight: 16,
                    }}
                  >
                    {plants.length}{' '}
                    {plants.length === 1
                      ? 'planta disponible'
                      : 'plantas disponibles'}
                  </Text>

                  <View
                    style={{
                      marginTop: 9,

                      flexDirection: 'row',
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color:
                          YoliaColors.white,

                        fontSize: 11,
                        fontWeight: '700',
                      }}
                    >
                      Explorar
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={13}
                      color={
                        YoliaColors.white
                      }
                      style={{
                        marginLeft: 4,
                      }}
                    />
                  </View>
                </View>
              </TouchableOpacity>

              {/*
              |--------------------------------------------------------------------------
              | ESCANEAR
              |--------------------------------------------------------------------------
              */}

              <TouchableOpacity
                activeOpacity={0.87}
                onPress={() =>
                  router.push('/scan')
                }
                style={{
                  flex: 1,

                  minHeight: 158,

                  borderRadius: 23,

                  backgroundColor:
                    YoliaColors.beigeLight,

                  borderWidth: 1,
                  borderColor:
                    YoliaColors.border,

                  padding: 17,

                  justifyContent:
                    'space-between',
                }}
              >
                <View
                  style={{
                    width: 43,
                    height: 43,

                    borderRadius: 14,

                    backgroundColor:
                      YoliaColors.white,

                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="scan-outline"
                    size={23}
                    color={
                      YoliaColors.green
                    }
                  />
                </View>

                <View>
                  <Text
                    style={{
                      color:
                        YoliaColors.text,

                      fontSize: 17,
                      fontWeight: '800',
                    }}
                  >
                    Escanear
                  </Text>

                  <Text
                    style={{
                      marginTop: 4,

                      color:
                        YoliaColors.textSecondary,

                      fontSize: 11,
                      lineHeight: 16,
                    }}
                  >
                    Identifica una planta
                  </Text>

                  <View
                    style={{
                      marginTop: 9,

                      flexDirection: 'row',
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color:
                          YoliaColors.green,

                        fontSize: 11,
                        fontWeight: '700',
                      }}
                    >
                      Abrir cámara
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={13}
                      color={
                        YoliaColors.green
                      }
                      style={{
                        marginLeft: 4,
                      }}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            </View>

            {/*
            |--------------------------------------------------------------------------
            | CATEGORÍAS
            |--------------------------------------------------------------------------
            */}

            {categorias.length > 0 && (
              <>
                <SectionHeader
                  title="Categorías"
                  subtitle="Explora según sus propiedades"
                  action="Ver todas"
                  onPress={() =>
                    abrirCatalogo()
                  }
                />

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={
                    false
                  }
                  contentContainerStyle={{
                    gap: 9,

                    paddingTop: 14,
                    paddingRight: 20,
                  }}
                >
                  {categorias.map(
                    (categoria, index) => {
                      const iconos: Array<
                        keyof typeof Ionicons.glyphMap
                      > = [
                        'leaf-outline',
                        'flower-outline',
                        'heart-outline',
                        'sparkles-outline',
                        'water-outline',
                      ];

                      return (
                        <TouchableOpacity
                          key={categoria}
                          activeOpacity={0.8}

                          onPress={() =>
                            abrirCatalogo({
                              categoria,
                            })
                          }

                          style={{
                            minWidth: 105,

                            backgroundColor:
                              YoliaColors.white,

                            borderWidth: 1,
                            borderColor:
                              YoliaColors.border,

                            borderRadius: 18,

                            paddingHorizontal: 14,
                            paddingVertical: 14,

                            alignItems: 'center',
                          }}
                        >
                          <View
                            style={{
                              width: 39,
                              height: 39,

                              borderRadius: 13,

                              backgroundColor:
                                YoliaColors.greenLight,

                              justifyContent:
                                'center',

                              alignItems:
                                'center',
                            }}
                          >
                            <Ionicons
                              name={
                                iconos[
                                  index %
                                    iconos.length
                                ]
                              }
                              size={19}
                              color={
                                YoliaColors.green
                              }
                            />
                          </View>

                          <Text
                            numberOfLines={1}
                            style={{
                              marginTop: 9,

                              maxWidth: 90,

                              color:
                                YoliaColors.text,

                              fontSize: 11,
                              fontWeight: '700',

                              textAlign:
                                'center',
                            }}
                          >
                            {categoria}
                          </Text>
                        </TouchableOpacity>
                      );
                    }
                  )}
                </ScrollView>
              </>
            )}

            {/*
            |--------------------------------------------------------------------------
            | DESCUBRE PLANTAS
            |--------------------------------------------------------------------------
            */}

            <SectionHeader
              title="Descubre plantas"
              subtitle="Aprende algo nuevo hoy"
              action="Ver todas"
              onPress={() =>
                abrirCatalogo()
              }
            />

            <ContenidoPlantas
              loading={loading}
              error={error}
              plants={plantasHome}
              abrirPlanta={abrirPlanta}
              cargarPlantas={cargarPlantas}
            />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

/*
|--------------------------------------------------------------------------
| ENCABEZADO DE SECCIÓN
|--------------------------------------------------------------------------
*/

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  action?: string;
  onPress?: () => void;
};

function SectionHeader({
  title,
  subtitle,
  action,
  onPress,
}: SectionHeaderProps) {
  return (
    <View
      style={{
        marginTop: 31,

        flexDirection: 'row',

        alignItems: 'flex-end',
        justifyContent: 'space-between',
      }}
    >
      <View
        style={{
          flex: 1,
          paddingRight: 10,
        }}
      >
        <Text
          style={{
            color: YoliaColors.text,

            fontSize: 20,
            fontWeight: '800',
          }}
        >
          {title}
        </Text>

        {subtitle ? (
          <Text
            style={{
              marginTop: 3,

              color:
                YoliaColors.textSecondary,

              fontSize: 12,
            }}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {action && onPress ? (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onPress}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: YoliaColors.green,

                fontSize: 12,
                fontWeight: '700',
              }}
            >
              {action}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={14}
              color={YoliaColors.green}
            />
          </View>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

/*
|--------------------------------------------------------------------------
| CONTENIDO DE PLANTAS
|--------------------------------------------------------------------------
*/

type ContenidoPlantasProps = {
  loading: boolean;
  error: string;
  plants: PlantaApi[];
  abrirPlanta: (id: number) => void;
  cargarPlantas: () => Promise<void>;
};

function ContenidoPlantas({
  loading,
  error,
  plants,
  abrirPlanta,
  cargarPlantas,
}: ContenidoPlantasProps) {
  /*
  |--------------------------------------------------------------------------
  | CARGANDO
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <View
        style={{
          paddingVertical: 45,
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
          }}
        >
          Cargando plantas...
        </Text>
      </View>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ERROR
  |--------------------------------------------------------------------------
  */

  if (error) {
    return (
      <View
        style={{
          marginTop: 16,

          padding: 24,

          backgroundColor:
            YoliaColors.white,

          borderRadius: 20,

          borderWidth: 1,
          borderColor:
            YoliaColors.border,

          alignItems: 'center',
        }}
      >
        <View
          style={{
            width: 58,
            height: 58,

            borderRadius: 20,

            backgroundColor: '#F8EDED',

            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Ionicons
            name="cloud-offline-outline"
            size={28}
            color={YoliaColors.danger}
          />
        </View>

        <Text
          style={{
            marginTop: 13,

            color: YoliaColors.text,

            fontSize: 16,
            fontWeight: '800',

            textAlign: 'center',
          }}
        >
          No pudimos cargar las plantas
        </Text>

        <Text
          style={{
            marginTop: 5,

            color:
              YoliaColors.textSecondary,

            fontSize: 12,
            lineHeight: 18,

            textAlign: 'center',
          }}
        >
          {error}
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() =>
            void cargarPlantas()
          }
          style={{
            marginTop: 15,

            backgroundColor:
              YoliaColors.green,

            paddingHorizontal: 18,
            paddingVertical: 10,

            borderRadius: 13,
          }}
        >
          <Text
            style={{
              color: YoliaColors.white,

              fontWeight: '700',
              fontSize: 12,
            }}
          >
            Reintentar
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | SIN PLANTAS
  |--------------------------------------------------------------------------
  */

  if (plants.length === 0) {
    return (
      <View
        style={{
          marginTop: 16,

          paddingVertical: 32,

          backgroundColor:
            YoliaColors.beigeLight,

          borderRadius: 20,

          alignItems: 'center',
        }}
      >
        <Ionicons
          name="leaf-outline"
          size={36}
          color={
            YoliaColors.greenSoft
          }
        />

        <Text
          style={{
            marginTop: 9,

            color:
              YoliaColors.textSecondary,
          }}
        >
          No se encontraron plantas
        </Text>
      </View>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | LISTA
  |--------------------------------------------------------------------------
  */

  return (
    <View
      style={{
        marginTop: 15,
        gap: 11,
      }}
    >
      {plants.map((item) => (
        <TouchableOpacity
          key={item.id_planta}
          activeOpacity={0.88}

          onPress={() =>
            abrirPlanta(item.id_planta)
          }

          style={{
            minHeight: 116,

            backgroundColor:
              YoliaColors.white,

            borderRadius: 20,

            borderWidth: 1,
            borderColor:
              YoliaColors.border,

            padding: 9,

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
          | FOTO
          |--------------------------------------------------------------------------
          */}

          <Image
            source={{
              uri: obtenerImagenPlanta(
                item.imagen_principal
              ),
            }}
            style={{
              width: 98,
              height: 98,

              borderRadius: 15,

              resizeMode: 'cover',

              backgroundColor:
                YoliaColors.beigeLight,
            }}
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
                alignItems: 'flex-start',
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

                <Text
                  numberOfLines={1}
                  style={{
                    marginTop: 3,

                    color:
                      YoliaColors.textSecondary,

                    fontSize: 11,

                    fontStyle: 'italic',
                  }}
                >
                  {item.nombre_cientifico}
                </Text>
              </View>

              <View
                style={{
                  width: 30,
                  height: 30,

                  borderRadius: 11,

                  backgroundColor:
                    YoliaColors.greenLight,

                  justifyContent: 'center',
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

            <View
              style={{
                alignSelf: 'flex-start',

                marginTop: 12,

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
                  maxWidth: 150,

                  color:
                    YoliaColors.greenDark,

                  fontSize: 10,
                  fontWeight: '700',
                }}
              >
                {item.categoria ||
                  'Sin categoría'}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}