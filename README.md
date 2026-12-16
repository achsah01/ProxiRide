This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

New apps use Swift Package Manager (SPM) for iOS dependencies. `init` sets this up for you, so you do not need CocoaPods or `pod install`.

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

When you add or remove a native library, the next iOS build picks up the change. To refresh the Swift Package Manager setup by hand, run:

```sh
npx react-native spm update
```

If `init` printed a warning that the Swift Package Manager setup failed, run this command in the project folder, then try again:

```sh
npx react-native spm add --deintegrate
```

#### Using CocoaPods instead

To create a new app with CocoaPods, add `--skip-spm` to the `init` command:

```sh
npx @react-native-community/cli@latest init MyApp --skip-spm
```

To switch an existing app from Swift Package Manager to CocoaPods, run:

```sh
npx react-native spm deinit
bundle install
cd ios && bundle exec pod install
```

With CocoaPods, run `bundle exec pod install` again each time you update your native dependencies. For more information, see the [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.


## Operational workflow branch

The `feature/operational-carpool-workflows` branch preserves the existing ride and booking backend while adding passenger search navigation, driver trip lifecycle actions, and optional Google Routes API estimates on ride details. The other branch's routing work was used as a reference; its changes that removed ride/booking routes and the related Prisma models were not merged.

### Google Routes API setup

Set `GOOGLE_ROUTES_API_KEY` as a **backend-only** environment secret. Enable the Google Routes API for the associated Google Cloud project and restrict the key to the Routes API and the backend's permitted server environment. Do not place this key in React Native source code or commit it.

The mobile app requests `POST /api/maps/route`; the backend calculates up to three driving routes and returns distance, estimated duration, typical duration, and route geometry. The app can open the selected origin/destination in Google Maps. This is not live vehicle tracking, route-overlap matching, place autocomplete, or a native embedded Google Maps SDK map.

### Driver trip lifecycle

The backend supports these transitions:
- `UPCOMING → IN_PROGRESS`
- `UPCOMING → CANCELLED`
- `IN_PROGRESS → COMPLETED`
- `IN_PROGRESS → CANCELLED`

Cancelling a ride cancels its pending/accepted bookings and releases its reserved seats. Completing a ride marks accepted bookings completed, cancels any still-pending requests, and clears the active seat reservation count.

### Important limitations

This is still a development prototype. The existing app's authentication is local/demo-only, and API endpoints still trust client-supplied user IDs. Driver licence/vehicle approval is not backed by a real verification workflow, so ride publishing remains locked in the mobile UI. Do not use this branch to arrange real journeys or deploy it as a public transport service. A proper authenticated API, WCC email ownership verification, driver/vehicle review, privacy controls, route matching, pickup coordination, live location, notifications, and safety escalation are required before a real-world pilot.
