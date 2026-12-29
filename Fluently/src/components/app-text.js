import { createContext, useContext } from 'react';
import { StyleSheet, Text as NativeText, TextInput as NativeTextInput } from 'react-native';

const FontContext = createContext(true);

export function FontProvider({ ready, children }) {
  return <FontContext.Provider value={ready}>{children}</FontContext.Provider>;
}

export function Text({ style, ...props }) {
  const ready = useContext(FontContext);
  const flattened = StyleSheet.flatten(style) || {};
  const serif = flattened.fontFamily === 'FluentlySerif';
  const bold = flattened.fontFamily === 'FluentlySansBold' || ['600', '700', '800', '900', 'bold'].includes(String(flattened.fontWeight));
  const fontFamily = serif ? 'FluentlySerif' : bold ? 'FluentlySansBold' : 'FluentlySans';
  return <NativeText {...props} style={[style, ready ? { fontFamily, fontWeight: 'normal' } : { fontFamily: undefined }]} />;
}

export function TextInput({ style, ...props }) {
  const ready = useContext(FontContext);
  return <NativeTextInput {...props} style={[style, ready && { fontFamily: 'FluentlySans', fontWeight: 'normal' }]} />;
}
