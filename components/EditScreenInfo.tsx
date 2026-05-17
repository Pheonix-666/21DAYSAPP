import React from 'react';
import { View, Text } from 'react-native';

export default function EditScreenInfo({ path }: { path: string }) {
  return (
    <View>
      <Text>{path}</Text>
    </View>
  );
}
