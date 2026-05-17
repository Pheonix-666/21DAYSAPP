import { Text as DefaultText, View as DefaultView } from 'react-native';
import { Colors, Typography } from '@/constants/Colors';

export type TextProps = DefaultText['props'] & {
  type?: 'headline' | 'headlineBold' | 'body' | 'bodyBold' | 'label';
};
export type ViewProps = DefaultView['props'] & {
  glass?: boolean;
};

export function Text(props: TextProps) {
  const { style, type = 'body', ...otherProps } = props;
  const fontFamily = Typography[type];
  
  return (
    <DefaultText 
      style={[
        { color: Colors.textPrimary, fontFamily }, 
        style
      ]} 
      {...otherProps} 
    />
  );
}

export function View(props: ViewProps) {
  const { style, glass, ...otherProps } = props;
  return (
    <DefaultView 
      style={[
        { backgroundColor: glass ? Colors.surface : Colors.background }, 
        style
      ]} 
      {...otherProps} 
    />
  );
}
