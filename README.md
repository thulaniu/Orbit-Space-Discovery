This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

Set `NASA_API_KEY` in `.env` (see [`.env.example`](.env.example)) for NASA
Astronomy Picture of the Day requests. Restart Metro after changing it. The key
is included in the app bundle, so do not treat it as a secret.
APOD requests use NASA's WordPress APOD Basic API, including its legacy date
codes and paginated date-range results.
Local `.env` variants are ignored by Git; `.env.example` remains tracked.

## Design system

Shared tokens and component styles live in `src/theme/index.ts`. The dark palette
provides semantic background, card, text, accent and border colors alongside
spacing, typography, radius and icon sizes. `theme.textStyles` defines the type
hierarchy; `theme.componentStyles` provides card, button, search, chip and tab
bar styles. Line heights are React Native pixel values, not CSS multipliers.
Existing light-screen neutral tokens remain available during the staged redesign.
The Home screen uses the dark palette with NASA APOD, an Explore shortcut and
horizontal live Spaceflight News cards. Pull down to refresh either feed; each
section also displays its own loading, empty and retry states.
Explore searches the Spaceflight News feed with a 500 ms debounce and loads
additional pages as you scroll. Its Launches, Events and Featured chips use the
API's related-launch, related-event and featured filters; they can be combined
with a search. Pull down to refresh the first page.
Details loads articles by their ID and shows notes and photos for saved
discoveries. Favorites are restored and saved through AsyncStorage; selected
photos are copied into app-private documents storage rather than temporary
picker cache. Removing a favorite also removes its associated notes and photos.
The My Universe screen previews saved notes and photos, with editing available
from Details. Profile shows account information and links to device app
settings; Orbit does not yet support changing its theme from Profile.
Login uses DummyJSON and saves its access token in Keychain/Keystore before
opening the authenticated app; favorites, notes and photo references are
non-sensitive data stored in AsyncStorage. Registration is simulated by
DummyJSON: new users are not persisted and cannot sign in as newly created
accounts. Use an existing DummyJSON test account to sign in.

To test the assigned personal-notes-and-photos twist, save a discovery, open
Details, add or edit a note and attach a gallery photo, then restart Orbit and
reopen it from My Universe. Clear an existing note in the editor to remove it.
Removing a favorite also removes its associated personal content.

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

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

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
