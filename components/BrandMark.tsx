import Svg, { Circle, Path } from "react-native-svg";

/**
 * Logo BacUp : un b dont la panse forme le creux d'un U,
 * et dont la branche droite monte en flèche (jaune).
 */
export function BrandMark({
  size = 20,
  body = "#FFFFFF",
  arrow = "#FFD23F",
}: {
  size?: number;
  body?: string;
  arrow?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="21 12 58 76" fill="none">
      <Path d="M26 17V65" stroke={body} strokeWidth={10} strokeLinecap="round" />
      <Circle cx={44} cy={65} r={18} stroke={body} strokeWidth={10} />
      <Path d="M62 65V22" stroke={body} strokeWidth={10} strokeLinecap="round" />
      <Path d="M51 33L62 22L73 33" stroke={arrow} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
