#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const pkg = require(path.resolve(__dirname, '..', 'package.json'));
const distDir = path.resolve(__dirname, '..', 'dist');
const distServerDir = path.resolve(__dirname, '..', 'dist-server');

function parseArgs(args) {
  const result = {
    port: 8081,
    command: null,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    switch (arg) {
      case 'start':
      case 'help':
      case 'version':
        result.command = arg;
        break;
      case '-p':
      case '--port':
        result.port = parseInt(args[++i]) || 8081;
        break;
      case '-V':
      case '--version':
        result.command = 'version';
        break;
      case '--help':
      case '-h':
        result.command = 'help';
        break;
    }
  }
  return result;
}

function checkBuild() {
  if (!fs.existsSync(distDir)) {
    console.log('Frontend not built. Building...');
    return false;
  }
  if (!fs.existsSync(distServerDir)) {
    console.log('Server not built. Building...');
    return false;
  }
  return true;
}

function startServer(port) {
  const serverPath = path.join(distServerDir, 'index.js');
  if (!fs.existsSync(serverPath)) {
    console.error('Server not found. Please run: npm run build:all');
    process.exit(1);
  }

  console.log(`Starting InkOS Web Server...`);
  console.log(`Server: http://localhost:${port}`);

  const env = {
    ...process.env,
    PORT: port,
    CORS_ORIGIN: `http://localhost:${port}`,
  };

  const server = spawn('node', [serverPath], {
    stdio: 'inherit',
    env,
  });

  server.on('close', (code) => {
    process.exit(code);
  });
}

function showHelp() {
  console.log(`
InkOS Web 小说写作管理系统

用法: inkos-web <command> [options]

命令:
  start     启动服务器
  help      显示帮助信息

选项:
  -p, --port <port>    设置服务器端口 (默认: 8081)
  -V, --version        显示版本信息
  -h, --help           显示帮助信息

示例:
  inkos-web start           # 使用默认端口 8081
  inkos-web start -p 9000  # 使用端口 9000
`);
}

function showVersion() {
  console.log(`@xiguanpm/inkos-web v${pkg.version}`);
}

const args = parseArgs(process.argv.slice(2));

switch (args.command) {
  case 'start':
    if (checkBuild()) {
      startServer(args.port);
    } else {
      console.log('Please build the project first: npm run build:all');
    }
    break;
  case 'version':
    showVersion();
    break;
  case 'help':
  default:
    if (!args.command) {
      console.log('请指定命令。使用 inkos-web help 查看帮助。\n');
    }
    showHelp();
}
