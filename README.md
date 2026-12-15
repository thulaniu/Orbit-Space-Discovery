# Orbit - Discover Beyond Our World

Orbit is a React Native CLI application for exploring astronomy imagery and
spaceflight news. Users can save discoveries and add personal notes and
photos to their favourites.

## Features

- DummyJSON login and simulated registration, with secure session storage.
- NASA Astronomy Picture of the Day and Spaceflight News feeds.
- Search, category filters, pagination and discovery details.
- Persistent favourites with personal notes and camera or gallery photos.
- Profile, logout and an offline Orbit AI demonstration.

## Screenshots

Actual Android emulator captures are available in the
[screenshots directory](screenshots/README.md):
[Login](screenshots/login.png), [Home](screenshots/home.png),
[Explore](screenshots/explore.png), [Details](screenshots/details.png),
[Favourites](screenshots/favourites.png), and
[Personal Notes & Photos](screenshots/notes-and-photos.png).

## Technology and architecture

Orbit uses TypeScript, React Native CLI, React Navigation, Redux Toolkit,
RTK Query, React Hook Form, Zod, Keychain/Keystore, AsyncStorage and Jest.
Feature screens are grouped under `src/features`, shared UI under
`src/components`, navigation under `src/navigation`, Redux state under
`src/app`, and API and persistence services under `src/services`.

RTK Query handles the NASA and Spaceflight News APIs; DummyJSON provides the
login and simulated registration endpoints. Orbit AI uses a local demo service
with a few prepared astronomy answers. It is not a live AI integration and
cannot answer arbitrary questions or retrieve current information. From Details,
the selected discovery's description can be passed to the demo; no messages,
discovery data or AI provider credentials are sent to a server. Chat history
is kept in memory only and cleared on logout.

### Technical decisions

The student's decisions:

- "I chose React Native with TypeScript to develop a structured, maintainable
  mobile application."
- "Redux Toolkit was used for application state management, while RTK Query
  handled API requests and caching."
- "I used `react-native-keychain` for sensitive authentication credentials
  and AsyncStorage for non-sensitive information such as favourites and
  preferences."

Photos are copied into app-private storage so saved references can outlive
the original picker cache.

## Setup and Android

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

Set `NASA_API_KEY` in `.env` (see [`.env.example`](.env.example)) for NASA
Astronomy Picture of the Day requests. Restart Metro after changing it. The key
is included in the app bundle, so do not treat it as a secret.
APOD requests use NASA's WordPress APOD Basic API, including its legacy date
codes and paginated date-range results.
Local `.env` variants are ignored by Git; `.env.example` remains tracked.

Install dependencies with `npm ci`; Node.js 22.11 or newer, a JDK and the
React Native Android development environment are required. Start an Android
emulator or connect a device. Start Metro with `npm start`, then run
`npm run android` in another terminal. If using a non-default Metro port, see
[HOW_TO_RUN_AND_TEST.md](HOW_TO_RUN_AND_TEST.md).

On Login, **Show Test Users** loads public sample accounts from DummyJSON
on demand; selecting one fills the form without displaying its password.
This requires network access. The regular manual login flow is unchanged.
Saved sessions are checked against DummyJSON on startup, after returning to
the app and periodically while active. Verification failures caused by
network or server errors are reported rather than treated as expired tokens.

## Verification

```sh
npx tsc --noEmit
npm run lint
npm test -- --runInBand
cd android && ./gradlew assembleDebug
```

Debug builds use the Android debug key. Release builds are not configured for
signing; a separately managed release key is needed if a signed release is
later required. See [the final QA report](FINAL_UI_QA_REPORT.md) for known
limitations and incomplete manual checks.

Native stability is not yet verified: intermittent Android emulator SIGSEGVs
remain unresolved. See [the investigation](NATIVE_CRASH_INVESTIGATION_REPORT.md)
and [submission checklist](FINAL_SUBMISSION_CHECKLIST.md) for current evidence
and outstanding manual checks.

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
Details, add or edit a note and attach a camera or gallery photo, then restart Orbit and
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
