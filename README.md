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

## Chennai road-routing demo

The passenger results screen requests road routes between a fixed allowlist of public Chennai landmarks. The backend calls Google Routes API and returns route geometry, up to three route alternatives, road distance, traffic-aware duration, and normal duration. The mobile app draws the returned geometry over OpenStreetMap tiles. A separate road-based demo matcher now calculates the requested road route, each fictional offer's baseline road route, and a waypoint route that inserts the requested pickup and drop in order.

Supported demo landmarks include WCC Campus, Government Museum (Egmore), Marina Beach, Guindy National Park, T. Nagar, Egmore Station, Nungambakkam, Chennai Lighthouse, Saidapet, and Nandanam. Every preview must start or end at WCC Campus. Free-form addresses and live device locations are not sent to the routing provider.

### Backend configuration

1. A parent/guardian or WCC administrator should create and secure the Google Cloud project, enable **Routes API**, and configure billing and suitable API restrictions.
2. In the backend folder, create a private `.env` file from `.env.example`.
3. Set `GOOGLE_ROUTES_API_KEY` in that backend-only `.env` file.
4. Start the backend with `npm run dev` from `backend/`.

Never put the Google key in React Native code, app config, screenshots, chat, or source control. Do not commit the real `.env` file.

### Road-based demo matching

`POST /api/demo-routing/matches` accepts only supported public landmarks, requires WCC Campus as one endpoint, and evaluates the four fixed fictional offers. It calculates direction-aware road-polyline corridor coverage, pickup/drop proximity to the offer road path, the original offer route distance, and the route distance after inserting the passenger's pickup and drop as ordered intermediate waypoints. Candidates are filtered by direction, overlap, access distance, added route distance, and sample departure-time difference, then ranked with weights of 40% overlap, 15% access proximity, 30% detour, and 15% sample time compatibility. Provider responses are cached in memory for 15 minutes (up to 300 route entries); the endpoint applies a per-process in-memory request limit. If road routing fails, the app shows an unavailable state instead of reverting to the old straight-line matcher.

Run backend checks from `backend/` with `npm run typecheck`, `npm test`, and `npm run build`.

### Demo limitations and deployment status

This is an engineering demonstration, **not a production transport service or deployment-ready ride-matching system**. It does not collect GPS, publish rides, match real people, dispatch drivers, accept bookings, share live locations, or coordinate journeys. The matcher uses a fixed four-offer fixture and road-polyline proximity (not authoritative road-segment IDs); its departure schedules are fictional samples. The cache and rate limit are process-local and must be replaced with shared infrastructure for multi-instance deployment. Provider quotas, billing, key restrictions, observability, load testing, and an adult/college-administered deployment review are still required. The map display uses OpenStreetMap tiles, while Google Routes API supplies road geometry and estimates.

