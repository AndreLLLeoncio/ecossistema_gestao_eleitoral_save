
import { View, StyleSheet, Text, Pressable, ScrollView, Animated } from "react-native"
import Feather from '@expo/vector-icons/Feather';
import { useState, useRef, useEffect } from "react";
import { Pessoais } from "./Pessoais";
import { Endereco } from "./Endereco";
import { Privacidade } from "./Privacidade";
import { Notificacao } from "./Notificacao";

function AnimatedChevron({ expanded }: { expanded: boolean }) {
  const rotateValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(rotateValue, {
      toValue: expanded ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [expanded]);

  const rotateInterpolate = rotateValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '90deg'],
  });

  return (
    <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
      <Feather name="chevron-right" size={30} color="#90A1B9" />
    </Animated.View>
  );
}

function AnimatedSection({ children, expanded }: { children: React.ReactNode, expanded: boolean }) {
  const translateY = useRef(new Animated.Value(-20)).current;
  const opacityValue = useRef(new Animated.Value(0)).current;
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (expanded) {
      setIsVisible(true);
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -20,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        })
      ]).start(() => {
        setIsVisible(false);
      });
    }
  }, [expanded]);

  if (!isVisible && !expanded) {
    return null;
  }

  return (
    <Animated.View
      style={{
        transform: [{ translateY }],
        opacity: opacityValue,
      }}
    >
      {children}
    </Animated.View>
  );
}

export function Main() {
  const [expanded, setExpanded] = useState(0);

  return (
    <ScrollView style={styles.scrollContainer}>
      <View style={styles.full}>
        <View style={styles.main}>
          <View style={styles.card}>
            <View style={styles.icon}><Feather name="user" size={30} color="#166BCA" /></View>
            <View style={styles.textContainer}>
              <Text style={styles.text1}>Meus Dados Pessoais</Text>
              <Text style={styles.text2}>Nome, CPF, Data de Nascimento</Text>
            </View>
            <Pressable style={styles.expand} onPress={() => setExpanded(expanded === 1 ? 0 : 1)}>
              <AnimatedChevron expanded={expanded === 1} />
            </Pressable>
          </View>
          <AnimatedSection expanded={expanded === 1}>
            <Pessoais />
          </AnimatedSection>

          <View style={styles.separator} />

          <View style={styles.card}>
            <View style={styles.icon}><Feather name="home" size={30} color="#166BCA" /></View>
            <View style={styles.textContainer}>
              <Text style={styles.text1}>Meu Endereço</Text>
              <Text style={styles.text2}>Rua, CEP, Localização</Text>
            </View>
            <Pressable style={styles.expand} onPress={() => setExpanded(expanded === 2 ? 0 : 2)}>
              <AnimatedChevron expanded={expanded === 2} />
            </Pressable>
          </View>
          <AnimatedSection expanded={expanded === 2}>
            <Endereco />
          </AnimatedSection>

          <View style={styles.separator} />

          <View style={styles.card}>
            <View style={styles.icon}><Feather name="shield" size={30} color="#166BCA" /></View>
            <View style={styles.textContainer}>
              <Text style={styles.text1}>Privacidade e LGPD</Text>
              <Text style={styles.text2}>Como seus dados são usados</Text>
            </View>
            <Pressable style={styles.expand} onPress={() => setExpanded(expanded === 3 ? 0 : 3)}>
              <AnimatedChevron expanded={expanded === 3} />
            </Pressable>
          </View>
          <AnimatedSection expanded={expanded === 3}>
            <Privacidade />
          </AnimatedSection>

          <View style={styles.separator} />

          <View style={styles.card}>
            <View style={styles.icon}><Feather name="bell" size={30} color="#166BCA" /></View>
            <View style={styles.textContainer}>
              <Text style={styles.text1}>Notificações</Text>
              <Text style={styles.text2}>Alertas de novas pesquisas</Text>
            </View>
            <Pressable style={styles.expand} onPress={() => setExpanded(expanded === 4 ? 0 : 4)}>
              <AnimatedChevron expanded={expanded === 4} />
            </Pressable>
          </View>
          <AnimatedSection expanded={expanded === 4}>
            <Notificacao />
          </AnimatedSection>

        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    marginBottom: 32,
  },
  full: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 32,
  },
  main: {
    width: '90%',
    borderWidth: 2,
    borderRadius: 8,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  card: {
    width: '100%',
    flexDirection: 'row',
    paddingVertical: 12,
  },
  icon: {
    width: '10%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  separator: {
    height: 2,
    backgroundColor: '#E2E8F0',
  },
  textContainer: {
    justifyContent: 'center',
  },
  text1: {
    color: '#1D293D',
    fontSize: 14,
    fontWeight: '500',
  },
  text2: {
    color: '#62748E',
    fontSize: 14,
    fontWeight: '400',
  },
  expand: {
    width: '10%',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
})
