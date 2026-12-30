import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { translate } from '@skillbridge/shared';
import { ERROR_THEME } from '../constants/theme';

interface State {
  hasError: boolean;
  message: string;
}

export class MobileErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected mobile render error' };
  }

  componentDidCatch(error: Error) {
    console.error('[SkillBridge Mobile ErrorBoundary]', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>{translate('en', 'errors.unexpectedTitle')}</Text>
          <Text style={styles.body}>{translate('en', 'errors.unexpectedDesc')}</Text>
          {this.state.message ? <Text style={styles.code}>{this.state.message}</Text> : null}
          <TouchableOpacity
            style={styles.button}
            onPress={() => this.setState({ hasError: false, message: '' })}
          >
            <Text style={styles.buttonText}>{translate('en', 'errors.tryAgain')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: ERROR_THEME.bg,
  },
  card: {
    width: '100%',
    borderRadius: 20,
    padding: 24,
    backgroundColor: ERROR_THEME.card,
    borderWidth: 1,
    borderColor: ERROR_THEME.border,
    gap: 10,
  },
  title: { color: ERROR_THEME.text, fontSize: 18, fontWeight: '800' },
  body: { color: ERROR_THEME.body, fontSize: 13, lineHeight: 19 },
  code: { color: ERROR_THEME.error, fontSize: 11, fontFamily: 'monospace' },
  button: {
    marginTop: 6,
    backgroundColor: ERROR_THEME.action,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: { color: ERROR_THEME.text, fontSize: 13, fontWeight: '800' },
});
