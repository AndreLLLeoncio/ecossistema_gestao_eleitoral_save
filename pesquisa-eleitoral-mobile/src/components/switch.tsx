import { StyleSheet, Pressable, Animated } from "react-native"
import { useState, useRef, useEffect } from "react";

interface SwitchProps {
  isEnabled: boolean;
  onToggle: () => void;
}

export function Switch({ isEnabled, onToggle }: SwitchProps) {
  const translateX = useRef(new Animated.Value(isEnabled ? 20 : 0)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: isEnabled ? 20 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [isEnabled]);

  return (
    <Pressable 
      style={[styles.switchContainer, isEnabled && styles.switchEnabled]}
      onPress={onToggle}
    >
      <Animated.View 
        style={[
          styles.switchThumb, 
          {
            transform: [{ translateX }]
          }
        ]} 
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  switchContainer: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#CBD5E0',
    justifyContent: 'center',
    padding: 2,
  },
  switchEnabled: {
    backgroundColor: '#166BCA',
  },
  switchThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
})