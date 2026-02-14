import { View, StyleSheet, Text } from "react-native"
import { useState } from "react";
import { Switch } from "../switch";

export function Notificacao() {
  const [notifications, setNotifications] = useState({
    newResearch: true,
    goalReminders: false,
    appUpdates: true,
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <View style={styles.full}>
      <View style={styles.container}>

        <View style={styles.line}>
          <View style={styles.textContainer}>
            <Text style={styles.text1}>Novas Pesquisas</Text>
            <Text style={styles.text2}>Avise-me quando houver novos roteiros.</Text>
          </View>
          <View style={styles.switch}>
            <Switch isEnabled={notifications.newResearch} onToggle={() => toggleNotification('newResearch')} />
          </View>
        </View>

        <View style={styles.separator} />

        <View style={styles.line}>
          <View style={styles.textContainer}>
            <Text style={styles.text1}>Lembretes de Meta</Text>
            <Text style={styles.text2}>Alertas sobre o progresso diário.</Text>
          </View>
          <View style={styles.switch}>
            <Switch isEnabled={notifications.goalReminders} onToggle={() => toggleNotification('goalReminders')} />
          </View>
        </View>

        <View style={styles.separator} />

        <View style={styles.line}>
          <View style={styles.textContainer}>
            <Text style={styles.text1}>Atualizações do App</Text>
            <Text style={styles.text2}>Notificar sobre novas versões do sistema.</Text>
          </View>
          <View style={styles.switch}>
            <Switch isEnabled={notifications.appUpdates} onToggle={() => toggleNotification('appUpdates')} />
          </View>
        </View>

      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  full: {
    borderTopWidth: 2,
    borderColor: '#E2E8F0',
    width: '100%',
    alignItems: 'center',
  },
  container: {
    width: '90%',
    paddingVertical: 20,
    gap: 20,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textContainer: {
    flex: 1,
    gap: 5,
  },
  text1: {
    color: '#1D293D',
    fontSize: 16,
    fontWeight: '700',
  },
  text2: {
    color: '#62748E',
    fontSize: 14,
    fontWeight: '400',
  },
  switch: {
    marginLeft: 16,
  },
  separator: {
    height: 1,
    backgroundColor: '#E2E8F0',
    width: '100%',
  },
})
