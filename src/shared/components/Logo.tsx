import { Image } from 'react-native';

type LogoProps = { size?: number; symbolOnly?: boolean };

export function Logo({ size = 120, symbolOnly = false }: LogoProps) {
  return (
    <Image
      accessibilityLabel="Notika"
      source={symbolOnly ? require('../../../assets/icon.png') : require('../../../assets/splash-icon.png')}
      resizeMode="contain"
      style={{ width: size, height: size }}
    />
  );
}
