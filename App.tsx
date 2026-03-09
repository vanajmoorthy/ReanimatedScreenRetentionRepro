/**
 * Minimal reproduction: react-native-reanimated entering/exiting/layout props
 * permanently retain RNSScreenView instances after navigation pop.
 *
 * Steps to reproduce:
 * 1. Run on iOS simulator or device
 * 2. Tap "Go to Detail" to navigate to the detail screen
 * 3. Tap "Go Back" to return to the home screen
 * 4. Repeat 5-6 times
 * 5. Open Xcode Memory Graph Debugger → search for "RNSScreenView"
 *
 * Expected: 1-2 RNSScreenView instances
 * Actual: 1 instance per navigation cycle — none are deallocated
 */

import React from 'react';
import {Button, Image, ScrollView, Text, View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Animated, {FadeIn, FadeOut, Layout} from 'react-native-reanimated';

const Stack = createNativeStackNavigator();

// Simulate a heavy screen with images and text (like a content/article screen)
function DetailScreen({navigation}: any) {
  return (
    <ScrollView style={{flex: 1, backgroundColor: '#fff'}}>
      {/* This Animated.View with entering/exiting/layout is the problem.
          It causes REAAnimationsManager._exitingViews to retain the RNSScreenView
          after the screen is popped. */}
      <Animated.View
        entering={FadeIn}
        exiting={FadeOut}
        layout={Layout.springify()}>
        <View style={{padding: 20}}>
          <Text style={{fontSize: 24, fontWeight: 'bold', marginBottom: 16}}>
            Detail Screen
          </Text>
          <Text style={{fontSize: 16, lineHeight: 24, marginBottom: 16}}>
            This screen simulates a content-heavy article view. Each visit to
            this screen permanently retains ~25-50 MB of native view hierarchy
            when Reanimated entering/exiting/layout props are present.
          </Text>

          {/* Add several images to increase per-screen memory footprint */}
          {Array.from({length: 5}, (_, i) => (
            <View key={i} style={{marginBottom: 16}}>
              <Image
                source={{
                  uri: `https://picsum.photos/400/300?random=${i}`,
                }}
                style={{width: '100%', height: 200, borderRadius: 8}}
              />
              <Text style={{fontSize: 14, marginTop: 8, color: '#666'}}>
                Image {i + 1} — each image adds decoded pixel data to the
                retained memory when the screen is not deallocated.
              </Text>
            </View>
          ))}

          <Button title="Go Back" onPress={() => navigation.goBack()} />
        </View>
      </Animated.View>
    </ScrollView>
  );
}

function HomeScreen({navigation}: any) {
  return (
    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
      <Text style={{fontSize: 20, marginBottom: 8}}>Home Screen</Text>
      <Text
        style={{
          fontSize: 14,
          color: '#666',
          marginBottom: 20,
          textAlign: 'center',
          paddingHorizontal: 40,
        }}>
        Navigate to Detail and back 5-6 times, then check Xcode Memory Graph
        for RNSScreenView instances.
      </Text>
      <Button
        title="Go to Detail"
        onPress={() => navigation.navigate('Detail')}
      />
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Detail" component={DetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
