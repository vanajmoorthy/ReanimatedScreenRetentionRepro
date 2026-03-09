# Reanimated Screen Retention Reproduction

Minimal reproduction for a `react-native-reanimated` bug where `entering`, `exiting`, and `layout` animation props on `Animated.View` permanently retain `RNSScreenView` instances after screens are popped from a native stack navigator.

## The bug

When an `Animated.View` with `entering`/`exiting`/`layout` props is rendered inside a screen in a native stack navigator (`react-native-screens` v4), popping the screen does **not** deallocate it. `REAAnimationsManager._exitingViews` holds a strong reference to the view, and the exit animation callback never fires because `react-native-screens` v4 removes the screen at the native level before Reanimated gets the callback.

Each retained screen holds ~25-50 MB of native view hierarchy (views, images, shadow tree, decoded pixels). After 8-10 navigations, iOS triggers a WatchdogTermination (OOM kill).

## Steps to reproduce

```bash
yarn install
cd ios && bundle exec pod install && cd ..
yarn ios
```

1. Tap **"Go to Detail"** to navigate to the detail screen
2. Tap **"Go Back"** to return to the home screen
3. Repeat 5-6 times
4. In Xcode, click the **Memory Graph Debugger** button
5. Search for `RNSScreenView`

**Expected:** 1-2 `RNSScreenView` instances
**Actual:** 1 instance per navigation cycle — none are deallocated

## Workaround

Replace `Animated.View` with a plain `View` (remove `entering`/`exiting`/`layout` props). This breaks the `_exitingViews` retain chain.

## Environment

| Package | Version |
|---|---|
| react-native | 0.80.2 |
| react-native-reanimated | 3.19.5 |
| react-native-screens | 4.10.0 |
| @react-navigation/native | 7.1.6 |
| @react-navigation/native-stack | 7.3.10 |
