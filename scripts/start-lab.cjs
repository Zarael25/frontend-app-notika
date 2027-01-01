process.env.EXPO_PUBLIC_API_URL = 'http://127.0.0.1:14016/api/v1';
process.argv.splice(2, process.argv.length, 'start', '--dev-client', '--localhost', '--port', '8086');
require('expo/bin/cli');
