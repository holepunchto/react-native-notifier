import { StyleSheet, Platform, type ViewStyle } from 'react-native';

const styles = StyleSheet.create<{ container: ViewStyle }>({
  container: {
    zIndex: 2,
    width: '100%',
    // @ts-ignore
    position: Platform.select({
      web: 'fixed',
      default: 'absolute',
    }),
    top: 0,
    left: 0,
  },
});

export default styles;
