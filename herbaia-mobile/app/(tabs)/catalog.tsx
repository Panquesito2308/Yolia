import Screen from '@/components/ui/Screen';
import { YoliaColors } from '@/constants/yoliaTheme';
import { API_URL } from '@/services/apiUrl';
import { obtenerPlantas, PlantaApi } from '@/services/plantsApi';

import { Ionicons } from '@expo/vector-icons';
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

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
| CATÁLOGO
|--------------------------------------------------------------------------
*/

export default function Catalog() {
  const router = useRouter();

  /*
  |--------------------------------------------------------------------------
  | PARÁMETROS RECIBIDOS DEL HOME
  |--------------------------------------------------------------------------
  */

  const params = useLocalSearchParams<{
    categoria?: string;
    q?: string;
  }>();

  /*
  |--------------------------------------------------------------------------
  | ESTADOS
  |--------------------------------------------------------------------------
  */

  const [plants, setPlants] = useState<PlantaApi[]>([]);

  const [search, setSearch] = useState(() => {
    return typeof params.q === 'string'
      ? params.q
      : '';
  });

  const [
    categoriaSeleccionada,
    setCategoriaSeleccionada,
  ] = useState(() => {
    if (
      typeof params.categoria === 'string' &&
      params.categoria.trim()
    ) {
      return params.categoria;
    }

    return 'Todas';
  });

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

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
  | RECARGAR AL ENTRAR AL CATÁLOGO
  |--------------------------------------------------------------------------
  */

  useFocusEffect(
    useCallback(() => {
      void cargarPlantas();
    }, [cargarPlantas])
  );

  /*
  |--------------------------------------------------------------------------
  | CATEGORÍAS DINÁMICAS
  |--------------------------------------------------------------------------
  */

  const categorias = useMemo(() => {
    const nombres = plants
      .map((plant) => plant.categoria)
      .filter(
        (categoria): categoria is string =>
          Boolean(categoria)
      );

    const unicas = Array.from(
      new Set(nombres)
    );

    return ['Todas', ...unicas];
  }, [plants]);

  /*
  |--------------------------------------------------------------------------
  | FILTRAR PLANTAS
  |--------------------------------------------------------------------------
  */

  const plantasFiltradas = useMemo(() => {
    const texto = search
      .trim()
      .toLowerCase();

    return plants.filter((plant) => {
      /*
      |--------------------------------------------------------------------------
      | FILTRO DE TEXTO
      |--------------------------------------------------------------------------
      */

      const nombreComun =
        plant.nombre_comun?.toLowerCase() || '';

      const nombreCientifico =
        plant.nombre_cientifico?.toLowerCase() || '';

      const categoria =
        plant.categoria?.toLowerCase() || '';

      const coincideTexto =
        !texto ||
        nombreComun.includes(texto) ||
        nombreCientifico.includes(texto) ||
        categoria.includes(texto);

      /*
      |--------------------------------------------------------------------------
      | FILTRO DE CATEGORÍA
      |--------------------------------------------------------------------------
      */

      const coincideCategoria =
        categoriaSeleccionada === 'Todas' ||
        plant.categoria === categoriaSeleccionada;

      return (
        coincideTexto &&
        coincideCategoria
      );
    });
  }, [
    plants,
    search,
    categoriaSeleccionada,
  ]);

  /*
  |--------------------------------------------------------------------------
  | ABRIR DETALLE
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
  | LIMPIAR FILTROS
  |--------------------------------------------------------------------------
  */

  function limpiarFiltros() {
    setSearch('');
    setCategoriaSeleccionada('Todas');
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
        contentContainerStyle={{
          paddingBottom: 135,
        }}
      >
        {/*
        |--------------------------------------------------------------------------
        | ENCABEZADO
        |--------------------------------------------------------------------------
        */}

        <View
          style={{
            marginTop: 8,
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
            Catálogo
          </Text>

          <Text
            style={{
              marginTop: 6,

              color: YoliaColors.textSecondary,

              fontSize: 14,
              lineHeight: 21,
            }}
          >
            Explora nuestra colección de plantas
            medicinales.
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

            backgroundColor: YoliaColors.white,

            borderRadius: 19,

            borderWidth: 1,
            borderColor: YoliaColors.border,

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
            placeholder="Buscar plantas..."
            placeholderTextColor="#99958F"
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            returnKeyType="search"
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
              onPress={() => setSearch('')}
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
        | ENCABEZADO CATEGORÍAS
        |--------------------------------------------------------------------------
        */}

        <View
          style={{
            marginTop: 26,

            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View>
            <Text
              style={{
                color: YoliaColors.text,

                fontSize: 17,
                fontWeight: '800',
              }}
            >
              Categorías
            </Text>

            <Text
              style={{
                marginTop: 2,

                color: YoliaColors.textSecondary,

                fontSize: 11,
              }}
            >
              Filtra las plantas por categoría
            </Text>
          </View>

          {(
            categoriaSeleccionada !== 'Todas' ||
            search.length > 0
          ) && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={limpiarFiltros}
            >
              <Text
                style={{
                  color: YoliaColors.green,

                  fontSize: 11,
                  fontWeight: '700',
                }}
              >
                Limpiar
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/*
        |--------------------------------------------------------------------------
        | FILTROS
        |--------------------------------------------------------------------------
        */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            gap: 8,

            paddingTop: 13,
            paddingRight: 20,
          }}
        >
          {categorias.map((categoria) => {
            const seleccionada =
              categoriaSeleccionada ===
              categoria;

            return (
              <TouchableOpacity
                key={categoria}
                activeOpacity={0.8}
                onPress={() =>
                  setCategoriaSeleccionada(
                    categoria
                  )
                }
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,

                  borderRadius: 50,

                  backgroundColor: seleccionada
                    ? YoliaColors.green
                    : YoliaColors.white,

                  borderWidth: 1,

                  borderColor: seleccionada
                    ? YoliaColors.green
                    : YoliaColors.border,
                }}
              >
                <Text
                  style={{
                    color: seleccionada
                      ? YoliaColors.white
                      : YoliaColors.text,

                    fontSize: 12,

                    fontWeight: seleccionada
                      ? '800'
                      : '600',
                  }}
                >
                  {categoria}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/*
        |--------------------------------------------------------------------------
        | RESULTADOS
        |--------------------------------------------------------------------------
        */}

        {!loading && !error && (
          <View
            style={{
              marginTop: 27,

              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                flex: 1,
              }}
            >
              <Text
                style={{
                  color: YoliaColors.text,

                  fontSize: 18,
                  fontWeight: '800',
                }}
              >
                {categoriaSeleccionada ===
                'Todas'
                  ? 'Todas las plantas'
                  : categoriaSeleccionada}
              </Text>

              <Text
                style={{
                  marginTop: 3,

                  color: YoliaColors.textSecondary,

                  fontSize: 11,
                }}
              >
                {plantasFiltradas.length}{' '}
                {plantasFiltradas.length === 1
                  ? 'planta encontrada'
                  : 'plantas encontradas'}
              </Text>
            </View>

            <View
              style={{
                width: 39,
                height: 39,

                borderRadius: 13,

                backgroundColor:
                  YoliaColors.greenLight,

                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="leaf-outline"
                size={19}
                color={YoliaColors.green}
              />
            </View>
          </View>
        )}

        {/*
        |--------------------------------------------------------------------------
        | CARGANDO
        |--------------------------------------------------------------------------
        */}

        {loading && (
          <View
            style={{
              paddingVertical: 70,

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

                color: YoliaColors.textSecondary,

                fontSize: 13,
              }}
            >
              Cargando catálogo...
            </Text>
          </View>
        )}

        {/*
        |--------------------------------------------------------------------------
        | ERROR
        |--------------------------------------------------------------------------
        */}

        {!loading && error ? (
          <View
            style={{
              marginTop: 25,

              padding: 25,

              borderRadius: 22,

              backgroundColor: YoliaColors.white,

              borderWidth: 1,
              borderColor: YoliaColors.border,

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
              No pudimos cargar el catálogo
            </Text>

            <Text
              style={{
                marginTop: 5,

                color: YoliaColors.textSecondary,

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
                marginTop: 16,

                backgroundColor:
                  YoliaColors.green,

                borderRadius: 13,

                paddingHorizontal: 18,
                paddingVertical: 10,
              }}
            >
              <Text
                style={{
                  color: YoliaColors.white,

                  fontSize: 12,
                  fontWeight: '700',
                }}
              >
                Reintentar
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/*
        |--------------------------------------------------------------------------
        | SIN RESULTADOS
        |--------------------------------------------------------------------------
        */}

        {!loading &&
          !error &&
          plantasFiltradas.length === 0 && (
            <View
              style={{
                marginTop: 25,

                paddingVertical: 40,
                paddingHorizontal: 25,

                borderRadius: 22,

                backgroundColor:
                  YoliaColors.beigeLight,

                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: 60,
                  height: 60,

                  borderRadius: 20,

                  backgroundColor:
                    YoliaColors.white,

                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="search-outline"
                  size={27}
                  color={YoliaColors.greenSoft}
                />
              </View>

              <Text
                style={{
                  marginTop: 13,

                  color: YoliaColors.text,

                  fontSize: 16,
                  fontWeight: '800',
                }}
              >
                Sin resultados
              </Text>

              <Text
                style={{
                  marginTop: 5,

                  color: YoliaColors.textSecondary,

                  fontSize: 12,
                  lineHeight: 18,

                  textAlign: 'center',
                }}
              >
                No encontramos plantas con los
                filtros seleccionados.
              </Text>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={limpiarFiltros}
                style={{
                  marginTop: 15,

                  paddingHorizontal: 17,
                  paddingVertical: 9,

                  borderRadius: 12,

                  backgroundColor:
                    YoliaColors.green,
                }}
              >
                <Text
                  style={{
                    color: YoliaColors.white,

                    fontSize: 11,
                    fontWeight: '700',
                  }}
                >
                  Mostrar todas
                </Text>
              </TouchableOpacity>
            </View>
          )}

        {/*
        |--------------------------------------------------------------------------
        | LISTA DE PLANTAS
        |--------------------------------------------------------------------------
        */}

        {!loading &&
          !error &&
          plantasFiltradas.length > 0 && (
            <View
              style={{
                marginTop: 16,

                gap: 11,
              }}
            >
              {plantasFiltradas.map((item) => (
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
                  | IMAGEN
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
                          color={YoliaColors.green}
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
          )}
      </ScrollView>
    </Screen>
  );
}