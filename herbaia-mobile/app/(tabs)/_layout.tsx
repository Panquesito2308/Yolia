
import { YoliaColors } from '@/constants/yoliaTheme';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: YoliaColors.green,
        tabBarInactiveTintColor: '#9B9892',

        tabBarShowLabel: false,

        tabBarStyle: {
          position: 'absolute',

          bottom: 12,
          left: 16,
          right: 16,

          height: 72,

          borderRadius: 24,

          backgroundColor: YoliaColors.white,

          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: YoliaColors.border,

          paddingTop: 8,
          paddingBottom: 8,

          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 16,

          shadowOffset: {
            width: 0,
            height: 6,
          },

          elevation: 12,
        },

        tabBarItemStyle: {
          height: 56,
        },
      }}
    >
      {/* INICIO */}

      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabItem
              focused={focused}
              activeIcon="home"
              inactiveIcon="home-outline"
              label="Inicio"
            />
          ),
        }}
      />

      {/* CATÁLOGO */}

      <Tabs.Screen
        name="catalog"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabItem
              focused={focused}
              activeIcon="leaf"
              inactiveIcon="leaf-outline"
              label="Catálogo"
            />
          ),
        }}
      />

      {/* ESCANEAR */}

      <Tabs.Screen
        name="scan"
        options={{
          // OCULTAR MENÚ DENTRO DEL ESCÁNER
          tabBarStyle: {
            display: 'none',
          },

          tabBarIcon: ({ focused }) => (
            <View
              style={{
                width: 58,
                height: 58,

                borderRadius: 19,

                backgroundColor: focused
                  ? YoliaColors.greenDark
                  : YoliaColors.green,

                justifyContent: 'center',
                alignItems: 'center',

                marginTop: -18,

                borderWidth: 4,
                borderColor: YoliaColors.background,

                shadowColor: YoliaColors.greenDark,
                shadowOpacity: 0.25,
                shadowRadius: 9,

                shadowOffset: {
                  width: 0,
                  height: 5,
                },

                elevation: 9,
              }}
            >
              <Ionicons
                name="scan-outline"
                size={27}
                color={YoliaColors.white}
              />
            </View>
          ),
        }}
      />

      {/* FAVORITOS */}

      <Tabs.Screen
        name="favorites"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabItem
              focused={focused}
              activeIcon="heart"
              inactiveIcon="heart-outline"
              label="Favoritos"
            />
          ),
        }}
      />

      {/* PERFIL */}

      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabItem
              focused={focused}
              activeIcon="person"
              inactiveIcon="person-outline"
              label="Perfil"
            />
          ),
        }}
      />

      {/* RUTAS OCULTAS */}

      <Tabs.Screen
        name="categories"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

/*
|--------------------------------------------------------------------------
| ITEM DE LA BARRA
|--------------------------------------------------------------------------
*/

type TabItemProps = {
  focused: boolean;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
  label: string;
};

function TabItem({
  focused,
  activeIcon,
  inactiveIcon,
  label,
}: TabItemProps) {
  return (
    <View
      style={{
        minWidth: 58,

        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 40,
          height: 32,

          borderRadius: 12,

          backgroundColor: focused
            ? YoliaColors.greenLight
            : 'transparent',

          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Ionicons
          name={focused ? activeIcon : inactiveIcon}
          size={21}
          color={
            focused
              ? YoliaColors.green
              : '#9B9892'
          }
        />
      </View>

      <Text
        numberOfLines={1}
        style={{
          marginTop: 2,

          color: focused
            ? YoliaColors.greenDark
            : '#9B9892',

          fontSize: 9,

          fontWeight: focused
            ? '800'
            : '600',
        }}
      >
        {label}
      </Text>
    </View>
  );
}
