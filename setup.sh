#!/usr/bin/env bash
set -e

echo "🚀 Setting up TrackIt (Local-only Environment)"

PROJECT_DIR="$(pwd)"
LOCAL_BIN="$PROJECT_DIR/.local/bin"
ANDROID_SDK_ROOT="$PROJECT_DIR/.android-sdk"

mkdir -p "$LOCAL_BIN"
mkdir -p "$ANDROID_SDK_ROOT"

##############################################
# 1️⃣ Install Node via nvm (local)
##############################################
if ! command -v nvm &> /dev/null; then
  echo "📦 Installing nvm..."
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
  source ~/.bashrc
fi

nvm install 20
nvm use 20

##############################################
# 2️⃣ Install Java locally
##############################################
if [ ! -d "$PROJECT_DIR/.jdk" ]; then
  echo "☕ Installing local JDK..."
  wget -q https://download.oracle.com/java/17/latest/jdk-17_linux-x64_bin.tar.gz
  tar -xf jdk-17_linux-x64_bin.tar.gz
  mv jdk-17* .jdk
  rm jdk-17_linux-x64_bin.tar.gz
fi

export JAVA_HOME="$PROJECT_DIR/.jdk"
export PATH="$JAVA_HOME/bin:$PATH"

##############################################
# 3️⃣ Install Android SDK locally
##############################################
if [ ! -d "$ANDROID_SDK_ROOT/cmdline-tools" ]; then
  echo "📱 Installing Android SDK locally..."
  cd "$ANDROID_SDK_ROOT"
  wget -q https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
  unzip -q commandlinetools-linux-*.zip
  mkdir -p cmdline-tools/latest
  mv cmdline-tools/* cmdline-tools/latest/
  rm commandlinetools-linux-*.zip
fi

export ANDROID_HOME="$ANDROID_SDK_ROOT"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

yes | sdkmanager --licenses

sdkmanager \
  "platform-tools" \
  "platforms;android-34" \
  "build-tools;34.0.0" \
  "system-images;android-34;google_apis;x86_64"

##############################################
# 4️⃣ Create local emulator
##############################################
if ! avdmanager list avd | grep -q TrackItDevice; then
  echo "🤖 Creating Emulator..."
  echo "no" | avdmanager create avd -n TrackItDevice -k "system-images;android-34;google_apis;x86_64"
fi

##############################################
# 5️⃣ Install Expo & EAS locally
##############################################
npm install expo-cli eas-cli --save-dev

##############################################
# 6️⃣ Install Project Dependencies
##############################################
cd "$PROJECT_DIR"
npm install

##############################################
# 7️⃣ Local runner
##############################################
cat <<EOF > run.sh
#!/usr/bin/env bash
export JAVA_HOME="$PROJECT_DIR/.jdk"
export ANDROID_HOME="$ANDROID_SDK_ROOT"
export PATH="$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin:$JAVA_HOME/bin:\$PATH"
npx expo start
EOF

chmod +x run.sh

echo ""
echo "✅ Local environment ready"
echo "Run app using: ./run.sh"
