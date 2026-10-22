
/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors.light & keyof typeof Colors.dark,
) {
  // Garantiza que el tema siempre sea light o dark.
  const theme = useColorScheme() === "dark" ? "dark" : "light";

  // Utiliza el color personalizado si existe.
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  }

  // Si no hay color personalizado, utiliza el tema predeterminado.
  return Colors[theme][colorName];
}
