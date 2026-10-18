import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import type { SymbolViewProps, SymbolWeight } from "expo-symbols";
import type { ComponentProps } from "react";
import type { OpaqueColorValue, StyleProp, TextStyle } from "react-native";

// Solo utilizamos los nombres de SF Symbols que son cadenas de texto.
type SFSymbolName = Extract<SymbolViewProps["name"], string>;

type MaterialIconName = ComponentProps<typeof MaterialIcons>["name"];

// Relación entre SF Symbols y Material Icons.
const MAPPING = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
} as const satisfies Partial<Record<SFSymbolName, MaterialIconName>>;

type IconSymbolName = keyof typeof MAPPING;

type IconSymbolProps = {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
};

/**
 * Componente de iconos para Android y web.
 *
 * Utiliza Material Icons con los nombres
 * definidos en MAPPING.
 */
export function IconSymbol({ name, size = 24, color, style }: IconSymbolProps) {
  const materialIconName = MAPPING[name];

  return (
    <MaterialIcons
      name={materialIconName}
      size={size}
      color={color}
      style={style}
    />
  );
}
