const { withAppBuildGradle } = require('expo/config-plugins');

// Ninja in Android SDK CMake 3.22 can reject generated object paths over 260 characters.
module.exports = config => withAppBuildGradle(config, mod => {
  const file = mod.modResults;
  if (process.platform === 'win32' && !file.contents.includes('CMAKE_OBJECT_PATH_MAX')) {
    file.contents = file.contents.replace(/^android \{/m, `android {
    defaultConfig {
        externalNativeBuild { cmake { arguments "-DCMAKE_OBJECT_PATH_MAX=248" } }
    }`);
  }
  return mod;
});
